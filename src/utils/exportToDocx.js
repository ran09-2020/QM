import { buildHTMLString } from './markdownToHtml.js';

/**
 * Post-processes OOXML inside a generated .docx archive so Microsoft Word
 * opens all paragraphs, headings, lists, and tables in native RTL mode.
 */
export async function enforceDocxRtl(u8) {
  const JSZipMod = await import('jszip');
  const JSZip = JSZipMod.default || JSZipMod;
  const zip = await JSZip.loadAsync(u8);

  const stylesFile = zip.file('word/styles.xml');
  if (stylesFile) {
    let stylesXml = await stylesFile.async('string');
    if (stylesXml.includes('<w:rPrDefault>')) {
      stylesXml = stylesXml.replace(/<w:rPrDefault>([\s\S]*?)<\/w:rPrDefault>/, (full) => {
        let updated = full.replace(/<w:lang[^>]*\/>/g, '<w:lang w:val="he-IL" w:bidi="he-IL"/>');
        if (!updated.includes('<w:rtl')) {
          updated = updated.replace('<w:rPr>', '<w:rPr><w:rtl/>');
        }
        return updated;
      });
    }
    if (stylesXml.includes('<w:pPrDefault/>')) {
      stylesXml = stylesXml.replace(
        '<w:pPrDefault/>',
        '<w:pPrDefault><w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr></w:pPrDefault>'
      );
    } else if (stylesXml.includes('<w:pPrDefault>')) {
      stylesXml = stylesXml.replace(/<w:pPrDefault>([\s\S]*?)<\/w:pPrDefault>/, (full, inner) => {
        if (!inner.includes('<w:pPr')) {
          return `<w:pPrDefault><w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr>${inner}</w:pPrDefault>`;
        }
        return full.replace(/<w:pPr>/, '<w:pPr><w:bidi/><w:jc w:val="right"/>');
      });
    }
    zip.file('word/styles.xml', stylesXml);
  }

  const docFile = zip.file('word/document.xml');
  if (docFile) {
    let docXml = await docFile.async('string');

    // Ensure every <w:p> has <w:bidi/> and right alignment in valid CT_PPr order (after pStyle/numPr/etc.)
    docXml = docXml.replace(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g, (match, inner) => {
      if (inner.includes('<w:pPr>')) {
        return match.replace(/<w:pPr>([\s\S]*?)<\/w:pPr>/, (pPrFull, pPrInner) => {
          let updated = pPrInner.replace(/<w:bidi\s*\/>/g, '');
          if (!/<w:jc\b/.test(updated)) {
            updated += '<w:jc w:val="right"/>';
          } else {
            updated = updated.replace(/<w:jc w:val="left"\/>/g, '<w:jc w:val="right"/>');
          }
          updated = updated.replace(/(<w:jc\b[^>]*\/>)/, '<w:bidi/>$1');
          return `<w:pPr>${updated}</w:pPr>`;
        });
      }
      if (inner.includes('<w:pPr/>')) {
        return match.replace('<w:pPr/>', '<w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr>');
      }
      return match.replace(/^(<w:p(?:\s[^>]*)?>)/, '$1<w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr>');
    });

    // Ensure non-pure-Latin runs carry <w:rtl/> and he-IL language so Word treats the document as Hebrew (עבר) rather than ENG
    docXml = docXml.replace(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g, (match, inner) => {
      const textMatch = inner.match(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/);
      const textVal = textMatch ? textMatch[1] : '';
      const isPureLatinWord = /^[A-Za-z0-9\s._-]+$/.test(textVal) && /[A-Za-z]/.test(textVal);
      if (isPureLatinWord) return match;

      if (inner.includes('<w:rPr>')) {
        if (!inner.includes('<w:rtl')) {
          return match.replace('<w:rPr>', '<w:rPr><w:rtl/>');
        }
        return match;
      }
      if (inner.includes('<w:rPr/>')) {
        return match.replace('<w:rPr/>', '<w:rPr><w:rtl/></w:rPr>');
      }
      return match.replace(/^(<w:r(?:\s[^>]*)?>)/, '$1<w:rPr><w:rtl/></w:rPr>');
    });

    // Ensure section properties specify RTL page/section direction
    docXml = docXml.replace(/<w:sectPr(?:\s[^>]*)?>([\s\S]*?)<\/w:sectPr>/g, (match, inner) => {
      if (inner.includes('<w:bidi')) return match;
      return match.replace(/^(<w:sectPr(?:\s[^>]*)?>)/, '$1<w:bidi/>');
    });

    // Ensure every <w:tblPr> has <w:bidiVisual/> at the end (valid CT_TblPr order)
    docXml = docXml.replace(/<w:tblPr>([\s\S]*?)<\/w:tblPr>/g, (match, inner) => {
      if (inner.includes('<w:bidiVisual')) return match;
      return `<w:tblPr>${inner}<w:bidiVisual/></w:tblPr>`;
    });

    // Flip left paragraph borders (e.g. blockquotes) to right borders
    docXml = docXml.replace(/<w:pBdr>([\s\S]*?)<\/w:pBdr>/g, (match) =>
      match.replace(/<w:left(\s[^>]*)\/>/g, '<w:right$1/>')
    );

    zip.file('word/document.xml', docXml);
  }

  const numberingFile = zip.file('word/numbering.xml');
  if (numberingFile) {
    let numXml = await numberingFile.async('string');
    numXml = numXml
      .replace(/<w:lvlJc w:val="left"\/>/g, '<w:lvlJc w:val="right"/>')
      .replace(/\bw:left=/g, 'w:right=');
    zip.file('word/numbering.xml', numXml);
  }

  return zip.generateAsync({ type: 'uint8array' });
}

/**
 * Converts markdown or structured artifact content into a standard .docx file
 * with full Word RTL support and triggers a browser download.
 */
export async function exportToDocx(content, title = 'מסמך') {
  const { htmlToDocx } = await import('wp-html-to-docx');
  const rawHTML = buildHTMLString(content, title, { forDocx: true });
  const docTitle = title || 'מסמך';

  const rawU8 = await htmlToDocx(rawHTML, {
    title: docTitle,
    defaultFont: 'Arial',
    language: {
      bidirectional: 'he-IL',
    },
    page: {
      size: 'A4',
      orientation: 'portrait',
      margin: {
        top: 20,
        right: 20,
        bottom: 20,
        left: 20,
        unit: 'mm',
      },
    },
  });

  const u8 = await enforceDocxRtl(rawU8);

  const blob = new Blob([u8], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const safeFilename = docTitle.replace(/[\\/:*?"<>|]/g, '_');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
