import { Page } from '@playwright/test';

const browsers = {
  "Edg": "MS Edge",
  "Chrome": "Chrome",
  "Safari": "Safari",
  "Firefox": "Firefox",
} as const;

const operatingSystems = {
  "Windows": "Windows",
  "Macintosh": "MacOS"
} as const;

// This function retrieves the user agent string from the browser
export async function getUserAgent(page: Page): Promise<string> {
  // @ts-ignore
  return page.evaluate(() => navigator.userAgent);
}

// This function determines the browser name based on the user agent string
export async function getBrowserName(page: Page): Promise<string> {
  const userAgent = await getUserAgent(page);
  
  if (userAgent.includes("Edg")) return browsers["Edg"];
  if (userAgent.includes("Chrome") && !userAgent.includes("Edg")) return browsers["Chrome"];
  if (userAgent.includes("Firefox")) return browsers["Firefox"];
  if (userAgent.includes("AppleWebKit") && !userAgent.includes("Chrome") && !userAgent.includes("Edg")) {
    return browsers["Safari"];
  }
  return "Unknown Browser";
}

// This function determines the operating system name based on the user agent string
export async function getOsName(page: Page): Promise<string> {
  const userAgent = await getUserAgent(page);
  
  if (userAgent.includes("Windows")) return operatingSystems["Windows"];
  if (userAgent.includes("Macintosh")) return operatingSystems["Macintosh"];
  return "Unknown OS";
}

/* This function retrieves detailed platform information, including the user agent, 
   the operating system, and the browser type*/
export async function getPlatformInfo(page: Page): Promise<{
  userAgent: string;
  isWindows: boolean;
  isMac: boolean;
  isChrome: boolean;
  isFirefox: boolean;
  isWebKit: boolean;
  isEdge: boolean;
}> {
  const userAgent = await getUserAgent(page);
  
  return {
    userAgent,
    isWindows: userAgent.includes('Windows'),
    isMac: userAgent.includes('Macintosh'),
    isChrome: userAgent.includes('Chrome') && !userAgent.includes('Edg'),
    isFirefox: userAgent.includes('Firefox'),
    isWebKit: userAgent.includes('AppleWebKit') && !userAgent.includes('Chrome') && !userAgent.includes('Edg'),
    isEdge: userAgent.includes('Edg')
  };
}