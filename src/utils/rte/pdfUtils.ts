import fs from 'fs-extra';
import pdfParse from 'pdf-parse';
import {PDFDocument, PDFArray, PDFString, PDFDict, PDFName} from 'pdf-lib';
import {extractUrlsEncodeDecode} from './encodeDecode';

let urlRegex =  /https?:\/\/([^\s]+(?:\n+[^\s]+)*)/g;

export async function extractUrlsFromPdf(filePath: string): Promise<string[]> {
    const pdfBuffer = await fs.readFile(filePath);
    const pdfData = await pdfParse(pdfBuffer);
    const pdfText = pdfData.text;    
    const urls: string [] = pdfText.match(urlRegex) || [];
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const commentsUrls: string[] = [];
   
    if(urls.length>0){
        const url1: string[] = pdfText.match(urlRegex) || [];
        const urlComplete = url1.map(urlClear =>urlClear.replace(/\n+/g, ''));
        const urlsFinal: string[] = await extractUrlsEncodeDecode(urlComplete);
       
        console.log('fdssdfds', urlsFinal);

         return urlsFinal;
        }else{                     
            for(const page of pdfDoc.getPages()){
                const annotations = page.node.Annots();
                if(annotations && annotations instanceof PDFArray){
                    annotations.asArray().forEach(annotRef => {
                        const annot = pdfDoc.context.lookup(annotRef);
                        if(annot instanceof PDFDict && annot.has(PDFName.of('Contents'))){
                            const comment = annot.get(PDFName.of('Contents'));
                            if(comment instanceof PDFString){
                                commentsUrls.push(comment.decodeText());
                            }
                        }
                    });
                }
            }

            const urls2: string[] = commentsUrls.flatMap(comment => comment.match(urlRegex)|| []); 
            return urls2;
            
        }
    
}