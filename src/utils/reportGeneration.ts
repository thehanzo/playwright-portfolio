import * as csv from 'fast-csv';

export async function generateReport(errorReport: {}, dataCSV: any, fileName: string){
    if (errorReport) {
        Object.keys(errorReport).forEach((pageName) => {  
            const pageReport = errorReport[pageName]
            
            Object.keys(pageReport).forEach((pathReport) => {
                const errorPath = pageReport[pathReport].errors

                errorPath.forEach((error) => {
                    dataCSV.push({
                        namePage: pageName,
                        errorPathFile: pathReport,
                        error
                    })
                })
            })
        })

        csv.writeToPath(`./${fileName}.csv`, dataCSV, {
            headers: true
        })
    }
}