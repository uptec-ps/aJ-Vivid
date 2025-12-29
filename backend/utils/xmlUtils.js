import net from 'net';

export const fetchXmlFromCore = (host, port, filePath, password) => {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port: parseInt(port) });
    let data = Buffer.alloc(0);

    const timeout = setTimeout(() => {
      socket.destroy();
      reject(new Error('Connection timeout'));
    }, 10000);

    socket.on('connect', () => {
      console.log(`Connected to ${host}:${port} for ${filePath}`);
      const request = `GET /xml/${filePath}?password=${password} HTTP/1.1\r\nHost: ${host}:${port}\r\nConnection: close\r\n\r\n`;
      socket.write(request);
    });

    socket.on('data', (chunk) => {
      data = Buffer.concat([data, chunk]);
    });

    socket.on('end', () => {
      clearTimeout(timeout);
      try {
        const response = data.toString('utf-8');

        // Für appleJuice Core: direkt XML ohne HTTP-Headers
        let xmlBody = response;

        // Entferne mögliche HTTP-Header-Überreste
        const headerEnd = response.indexOf('\r\n\r\n');
        if (headerEnd !== -1) {
          xmlBody = response.substring(headerEnd + 4);
        }

        // Finde XML-Start
        const xmlStart = xmlBody.indexOf('<?xml');
        if (xmlStart !== -1) {
          xmlBody = xmlBody.substring(xmlStart);
        } else {
          const appStart = xmlBody.indexOf('<applejuice');
          if (appStart !== -1) {
            xmlBody = xmlBody.substring(appStart);
          }
        }

        xmlBody = xmlBody.trim();
        if (!xmlBody || xmlBody.length === 0) {
          reject(new Error('No XML data in response'));
          return;
        }

        console.log(`Received XML data for ${filePath}, length: ${xmlBody.length}`);
        resolve(xmlBody);
      } catch (error) {
        console.error('Error processing XML response:', error);
        reject(error);
      }
    });

    socket.on('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
};

export const parseXmlToJson = (xmlString) => {
  return new Promise((resolve, reject) => {
    import('xml2js').then(xml2js => {
      xml2js.parseString(xmlString, { explicitArray: false, ignoreAttrs: true }, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    }).catch(reject);
  });
};
