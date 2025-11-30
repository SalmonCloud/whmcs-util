// Due to the lack of control structure,
// the current one only works with Roger's traffic bot VPS page.
// Visit the URL below and test the script in your browser console.
//
// https://billing.salmoncloud.co.uk/7yUbERQ2Em9V49zN/clientsservices.php?id=1003
//

const TARGET_URL_PREFIX = "https://billing.salmoncloud.co.uk/7yUbERQ2Em9V49zN/clientsservices.php?id=";

function checkRangeSyntax(arrRange) {
    console.assert(Array.isArray(arrRange), "arrRange is %o", arrRange);
    for (let i = 0; i < arrRange.length; i++) {
        const range = arrRange[i];
        console.assert(typeof range === "string", "range is %o", range);
        if (/^[0-9]+$/.test(range)) {
            continue;
        }
        if (/^[0-9]+-[0-9]+$/.test(range)) {
            continue;
        }
        return false;
    }
    return true;
}

// Exports this only when executed by Node.
// Keeps the exports untouched when in a browser.
if (typeof module !== "undefined" && typeof module.exports !== "undefined") {
    module.exports = checkRangeSyntax;
}

async function sendGetRequest(serviceId) {
    const targetUrl = TARGET_URL_PREFIX + serviceId;
    console.log("Sending GET request to " + serviceId + "...");
    try {
        const response = await fetch(targetUrl, {
            method: "GET",
            headers: {
                "Accept": "text/html"
            }
        });
        console.log("Service ID", serviceId, "GET request", "HTTP Status:", response.status);
        console.log("Service ID", serviceId, "GET request", "Response Headers:", [...response.headers.entries()]);

        return await response.text();
    } catch (error) {
        console.error(error);
        return "";
    }
} 

async function buildPayload(html, csrfToken) {
    const doc = (new DOMParser()).parseFromString(html, "text/html");
    let trafficOption;
    if (doc.querySelector('select[name="configoption[21]"]')) {
        trafficOption = "configoption[21]";
    } else {
        trafficOption = "configoption[22]";
    }
    //console.log(trafficOption);

    const selectors = {
        "regdate": 'input[name="regdate"]',
        "packageid": 'select[name="packageid"]',
        "qty": 'input[name="qty"]',
        "firstpaymentamount": 'input[name="firstpaymentamount"]',
        "server": 'select[name="server"]',
        "amount": 'input[name="amount"]',
        "domain": 'input[name="domain"]',
        "nextduedate": 'input[name="nextduedate"]',
        "dedicatedip": 'input[name="dedicatedip"]',
        "termination_date": 'input[name="termination_date"]',
        "username": 'input[name="username"]',
        "billingcycle": 'select[name="billingcycle"]',
        "password": 'input[name="password"]',
        "paymentmethod": 'select[name="paymentmethod"]',
        "domainstatus": 'select[name="domainstatus"]',
        "promoid": 'select[name="promoid"]',
        "configoption[23]": 'input[name="configoption[23]"]', // Storage
        [trafficOption]: 'select[name="' + trafficOption + '"]',
        // Monthly traffic have different options for different regions.
        "configoption[14]": 'select[name="configoption[14]"]', // IPv4 addresses
        "modulefields[0]": 'input[name="modulefields[0]"]', // Server ID
        "subscriptionid": 'input[name="subscriptionid"]',
        "overidesuspenduntil": 'input[name="overidesuspenduntil"]',
        "autoterminatereason": 'input[name="autoterminatereason"]',
        "notes": 'textarea[name="notes"]',
    }
    //console.log(selectors);

    const payload = new URLSearchParams({
        "token": csrfToken,
        "__fpfrm1": "1",
        "regdate": doc.querySelector(selectors["regdate"]).value,
        "oldpackageid": doc.querySelector(selectors["packageid"]).value,
        "packageid": doc.querySelector(selectors["packageid"]).value,
        "qty": doc.querySelector(selectors["qty"]).value,
        "firstpaymentamount": doc.querySelector(selectors["firstpaymentamount"]).value,
        "server": doc.querySelector(selectors["server"]).value,
        "amount": doc.querySelector(selectors["amount"]).value,
        "autorecalc": "on",
        "domain": doc.querySelector(selectors["domain"]).value,
        "oldnextduedate": doc.querySelector(selectors["nextduedate"]).value,
        "nextduedate": doc.querySelector(selectors["nextduedate"]).value,
        "dedicatedip": doc.querySelector(selectors["dedicatedip"]).value,
        "termination_date": doc.querySelector(selectors["termination_date"]).value,
        "username": doc.querySelector(selectors["username"]).value,
        "billingcycle": doc.querySelector(selectors["billingcycle"]).value,
        "password": doc.querySelector(selectors["password"]).value,
        "paymentmethod": doc.querySelector(selectors["paymentmethod"]).value,
        "domainstatus": doc.querySelector(selectors["domainstatus"]).value,
        "promoid": doc.querySelector(selectors["promoid"]).value,
        "configoption[23]": doc.querySelector(selectors["configoption[23]"]).value,
        [trafficOption]: doc.querySelector(selectors[trafficOption]).value,
        "configoption[14]": doc.querySelector(selectors["configoption[14]"]).value,
        "modulefields[0]": doc.querySelector(selectors["modulefields[0]"]).value,
        "subscriptionid": doc.querySelector(selectors["subscriptionid"]).value,
        "overidesuspenduntil": doc.querySelector(selectors["overidesuspenduntil"]).value,
        "autoterminatereason": doc.querySelector(selectors["autoterminatereason"]).value,
        "notes": doc.querySelector(selectors["notes"]).value,
    });
    //console.log(payload);
    return payload;
}

async function sendPostRequest(serviceId, requestBody) {
    const targetUrl = TARGET_URL_PREFIX + serviceId;
    console.log("Sending POST request...");
    try {
        const response = await fetch(targetUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: requestBody.toString()
        });
        console.log("HTTP Status:", response.status);
        console.log("Response Headers:", [...response.headers.entries()]);

        // return response.text();
    } catch (error) {
        console.error(error);
    }
}

async function enableRecalculate(serviceId, csrfToken) {
    console.assert(typeof serviceId === "string", "serviceId is %o", serviceId);
    const html = await sendGetRequest(serviceId);
    const payload = await buildPayload(html, csrfToken);
    await sendPostRequest(serviceId, payload);
}

async function main() {
    const CSRF_TOKEN = prompt(
        "1. Perform a POST request with your browser console open, e.g. submit a form.\n" +
        "2. Check the request header and copy the value of the token header.\n" +
        "3. Paste the token in this window."
    );
    // TODO: LOW PRIORITY. Determine if CSRF token has expired and get a new one if so.

    // TODO: Implement an input and a loop to iterate over a range of services.
    const ranges = prompt(
        "Please enter IDs of services whose prices are to be recalculated:\n" +
        "Syntax: A single service ID for one service only.\n" +
        '        Use "-" to connect two ends of a range (both ends included).\n' +
        '        Use "," to separate ranges.\n' +
        "Example: 102,1001-1005"
    );

    const arrRange = ranges.split(",");
    if (!checkRangeSyntax(arrRange)) {
        console.log("Please check your range syntax and try again!");
        return;
    }

    for (let i = 0; i < arrRange.length; i++) {
        const strRange = arrRange[i];
        // TODO: Parse HTML to determine if the price of service should be recalculated.
        if (/^[0-9]+$/.test(strRange)) {
            // strRange is a single number, i.e. strRange == serviceId.
            await enableRecalculate(strRange, CSRF_TOKEN);
        }
        else {
            // strRange is a range of service IDs.
            const arrStartEnd = strRange.split("-");
            const start = Number(arrStartEnd[0]);
            const end = Number(arrStartEnd[1]);

            for (let serviceId = start; serviceId <= end; serviceId++) {
                await enableRecalculate(String(serviceId), CSRF_TOKEN);
            }
        }
    }
}

main();

// fetch(window.location.href, {
//     method: "POST",
//     headers: {
//         "Content-Type": "application/x-www-form-urlencoded" // or "application/json"
//     },
//     body: params.toString()
// })
//     .then(response => {
//         console.log("Status:", response.status);
//         console.log("Headers", [...response.headers.entries()]);
//         return response.text();
// })
//     .then(html => console.log(html))
//     .catch(error => console.error(error));
