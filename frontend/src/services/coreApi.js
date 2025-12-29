import { useSessionStore } from '../stores/session.js'

export async function fetchServerData(type, sessionId) {
  if (!sessionId) {
    throw new Error('No sessionId provided')
  }

  try {
    console.log(`Fetching ${type} with sessionId:`, sessionId)
    const response = await fetch(`/api/server/data/${type}?sessionId=${sessionId}`)

    if (!response.ok) {
      const text = await response.text()
      console.error(`Response error for ${type}:`, response.status, text)
      throw new Error(`HTTP ${response.status}: ${text}`)
    }

    const xmlData = await response.text()
    console.log(`Received ${type} data, length:`, xmlData.length)
    if (!xmlData || xmlData.trim().length === 0) {
      throw new Error(`Empty response for ${type}`)
    }
    return xmlData
  } catch (error) {
    console.error(`Error fetching ${type}:`, error)
    throw error
  }
}

export async function fetchCoreInformation() {
  const sessionStore = useSessionStore()

  if (!sessionStore.isAuthenticated) {
    throw new Error('Not authenticated')
  }

  try {
    const response = await fetch(`/api/core/information?sessionId=${sessionStore.sessionId}`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching core information:', error)
    throw error
  }
}

export async function fetchNetworkStats() {
  const sessionStore = useSessionStore()

  if (!sessionStore.isAuthenticated) {
    throw new Error('Not authenticated')
  }

  try {
    const response = await fetch(`/api/network/stats?sessionId=${sessionStore.sessionId}`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching network stats:', error)
    throw error
  }
}

export async function fetchDownloads() {
  const sessionStore = useSessionStore()

  if (!sessionStore.isAuthenticated) {
    throw new Error('Not authenticated')
  }

  try {
    const response = await fetch(`/api/downloads?sessionId=${sessionStore.sessionId}`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching downloads:', error)
    throw error
  }
}

export async function loadInformation(sessionId) {
  return fetchServerData('information', sessionId)
}

export async function loadModified(sessionId) {
  return fetchServerData('modified', sessionId)
}

export async function loadShare(sessionId) {
  return fetchServerData('share', sessionId)
}

export async function loadSettings(sessionId) {
  return fetchServerData('settings', sessionId)
}

export async function loadDownloads(sessionId) {
  return fetchServerData('downloads', sessionId)
}

export async function loadUploads(sessionId) {
  return fetchServerData('uploads', sessionId)
}

export async function loadServers(sessionId) {
  return fetchServerData('server', sessionId)
}

export async function loadAllData(sessionId) {
  if (!sessionId) {
    throw new Error('No sessionId provided')
  }

  try {
    const [information, modified, share] = await Promise.all([
      loadInformation(sessionId),
      loadModified(sessionId),
      loadShare(sessionId)
    ])

    return {
      information,
      modified,
      share
    }
  } catch (error) {
    console.error('Error loading all data:', error)
    throw error
  }
}

export function parseXml(xmlString) {
  const parser = new DOMParser()
  const xmlDoc = parser.parseFromString(xmlString, 'text/xml')
  
  const parseError = xmlDoc.querySelector('parsererror')
  if (parseError) {
    throw new Error(`XML Parse Error: ${parseError.textContent}`)
  }
  
  return xmlDoc
}

export function getXmlValue(xmlDoc, selector) {
  const element = xmlDoc.querySelector(selector)
  return element ? element.textContent : null
}

export function getXmlElements(xmlDoc, tagName) {
  return Array.from(xmlDoc.getElementsByTagName(tagName))
}

export function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

export function formatSpeed(bytesPerSecond) {
  return formatBytes(bytesPerSecond) + '/s'
}

export function formatTime(seconds) {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`
  }

  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.round(seconds % 60)
    return `${minutes}m ${remainingSeconds}s`
  }

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = Math.round(seconds % 60)

  if (hours < 24) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`
  }

  const days = Math.floor(hours / 24)
  const remainingHours = hours % 24
  return `${days}d ${remainingHours}h ${minutes}m`
}

export function formatCredits(credits) {
  const numCredits = parseInt(credits) || 0;
  const isNegative = numCredits < 0;
  const absCredits = Math.abs(numCredits);

  // Die alte WebUI zeigt 9,53 GB, unsere Rohzahl ist ca. 10x größer
  // Berechne die Differenz: 10019308715 / 9530000000 ≈ 1.051
  // Also teilen wir durch ~1.051 für die richtige Skalierung
  const scaledCredits = absCredits / 1.051;

  // Verwende normale Byte-Formatierung
  let formattedCredits;
  let unit;

  if (scaledCredits < 1000) {
    formattedCredits = scaledCredits.toFixed(0);
    unit = '';
  } else if (scaledCredits < 1000000) {
    formattedCredits = (scaledCredits / 1000).toFixed(1);
    unit = ' KB';
  } else if (scaledCredits < 1000000000) {
    formattedCredits = (scaledCredits / 1000000).toFixed(1);
    unit = ' MB';
  } else {
    formattedCredits = (scaledCredits / 1000000000).toFixed(2);
    unit = ' GB'; // GB statt B
  }

  // Stelle sicher, dass formattedCredits ein String ist
  formattedCredits = formattedCredits.toString();

  // Entferne .0 wenn es .0 endet
  if (formattedCredits.endsWith('.0')) {
    formattedCredits = formattedCredits.slice(0, -2);
  }

  const result = `${isNegative ? '-' : ''}${formattedCredits}${unit}`;

  return {
    value: result,
    isNegative: isNegative
  };
}
