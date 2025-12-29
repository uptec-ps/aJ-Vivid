import path from 'path';
import fs from 'fs';
import { fetchXmlFromCore, parseXmlToJson } from '../utils/xmlUtils.js';
import { getCachedData } from '../utils/cache.js';
import sessionStore from '../utils/fileSessionStore.js';
import logger from '../utils/logger.js';

export const getCoreInformation = async (sessionId) => {
  const sessionData = await sessionStore.get(sessionId);
  if (!sessionData) {
    throw new Error('Session not found');
  }

  const { ip, port, password } = sessionData;

  const cacheKey = `core_info_${sessionId}`;

  return await getCachedData(cacheKey, async () => {
    const xmlData = await fetchXmlFromCore(ip, port, 'information.xml', password);
    const parsed = await parseXmlToJson(xmlData);

    const applejuice = parsed.applejuice || {};
    return {
      credits: applejuice.credits || 0,
      version: applejuice.version || 'Unknown',
      os: applejuice.os || 'Unknown',
    };
  }, 30000); // Cache for 30 seconds
};

export const getNetworkStats = async (sessionId) => {
  const sessionData = await sessionStore.get(sessionId);
  if (!sessionData) {
    throw new Error('Session not found');
  }

  const { ip, port, password } = sessionData;

  const xmlData = await fetchXmlFromCore(ip, port, 'information.xml', password);
  const parsed = await parseXmlToJson(xmlData);

  const applejuice = parsed.applejuice || {};
  const connections = applejuice.connections || {};

  return {
    activeConnections: connections.connection ? (Array.isArray(connections.connection) ? connections.connection.length : 1) : 0,
  };
};

export const getDownloads = async (sessionId) => {
  const sessionData = await sessionStore.get(sessionId);
  if (!sessionData) {
    throw new Error('Session not found');
  }

  const { ip, port, password } = sessionData;

  const xmlData = await fetchXmlFromCore(ip, port, 'modified.xml', password);
  const parsed = await parseXmlToJson(xmlData);

  const applejuice = parsed.applejuice || {};
  const downloads = applejuice.downloads || {};

  let downloadsList = [];
  if (downloads.download) {
    if (Array.isArray(downloads.download)) {
      downloadsList = downloads.download;
    } else {
      downloadsList = [downloads.download];
    }
  }

  return {
    downloads: downloadsList,
    totalDownloads: downloadsList.length,
  };
};
