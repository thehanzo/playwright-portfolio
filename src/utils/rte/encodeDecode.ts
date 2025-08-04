import { expect } from '@playwright/test';

export async function extractUrlsEncodeDecode(urls: string[]): Promise<string[]>{

    const encodeUrls = (urls: string[]):string[]=>{
        return urls.map(urlEncode => encodeURIComponent(urlEncode));
    }
    const decodeUrls = (encodeUrls: string[]): string [] =>{
        return encodeUrls.map(urlEncode => decodeURIComponent(urlEncode));
    }
    
    const encodeUrlsFinal = encodeUrls(urls);
        encodeUrlsFinal.forEach((encodeUrl, index) => {
        expect(encodeUrl).not.toBe(urls[index]);        
    });
    
    const decodeUrlsFinal = decodeUrls(urls);
        decodeUrlsFinal.forEach((decodeUrls, index) => {
        expect(decodeUrls).not.toBe(urls[index]);   
    });
             
    return decodeUrlsFinal;
    
}