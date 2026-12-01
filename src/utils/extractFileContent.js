const MAX_IMAGE_DIM = 1600;
const COMPRESS_THRESHOLD_BYTES = 400 * 1024;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      resolve({ name: file.name, type: 'inlineData', mimeType: file.type, data: base64String });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

async function compressImageIfNeeded(file) {
  if (
    file.size <= COMPRESS_THRESHOLD_BYTES ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif'
  ) {
    return readAsDataUrl(file);
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    const base64String = dataUrl.split(',')[1];
    if (base64String && base64String.length * 0.75 < file.size) {
      return { name: file.name, type: 'inlineData', mimeType: 'image/jpeg', data: base64String };
    }
  } catch {
    // Fall back to original file if canvas compression is unsupported
  }

  return readAsDataUrl(file);
}

/**
 * Extracts text or base64 inlineData from an uploaded file.
 * Dynamically imports heavy parsers (mammoth, xlsx) only when needed.
 */
export function extractAttachedFile(file) {
  return new Promise((resolve, reject) => {
    const fileType = file.type;
    const fileName = file.name;

    if (
      fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileName.endsWith('.docx')
    ) {
      file.arrayBuffer().then(async (arrayBuffer) => {
        try {
          const mammothMod = await import('mammoth');
          const mammoth = mammothMod.default || mammothMod;
          const result = await mammoth.extractRawText({ arrayBuffer });
          resolve({ name: fileName, type: 'text', data: result.value });
        } catch (err) {
          reject(err);
        }
      }).catch(reject);
    } else if (
      fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      fileType === 'application/vnd.ms-excel' ||
      fileName.endsWith('.xlsx') ||
      fileName.endsWith('.xls') ||
      fileName.endsWith('.csv')
    ) {
      file.arrayBuffer().then(async (arrayBuffer) => {
        try {
          const XLSX = await import('xlsx');
          const workbook = XLSX.read(arrayBuffer, { type: 'array' });
          let extractedText = '';
          workbook.SheetNames.forEach((sheetName) => {
            extractedText += `\n--- גיליון: ${sheetName} ---\n`;
            const worksheet = workbook.Sheets[sheetName];
            extractedText += XLSX.utils.sheet_to_csv(worksheet);
          });
          resolve({ name: fileName, type: 'text', data: extractedText });
        } catch (err) {
          reject(err);
        }
      }).catch(reject);
    } else if (fileType.startsWith('image/')) {
      compressImageIfNeeded(file).then(resolve).catch(reject);
    } else if (fileType === 'application/pdf') {
      readAsDataUrl(file).then(resolve).catch(reject);
    } else {
      resolve(null);
    }
  });
}
