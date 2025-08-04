// Util to import node modules dynamically
// This fixes issue: Error: require() of ES Module node_modules/.../....js
const dynamicImport = async (packageName: string) =>
    new Function(`return import('${packageName}')`)();
  
  export default dynamicImport;