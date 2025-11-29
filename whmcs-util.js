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
    // TODO: Parse doc to dynamically build payload.

    const payload = new URLSearchParams({
        token: csrfToken,
        __fpfrm1: "1",
        regdate: "2025-10-26",
        oldpackageid: "1",
        packageid: "1",
        qty: "1",
        firstpaymentamount: "3.65",
        server: "1",
        amount: "76.00",
        autorecalc: "on",
        domain: "TGTrafficMonitorBot",
        oldnextduedate: "2027-10-01",
        nextduedate: "2027-10-01",
        dedicatedip: "104.234.4.18",
        termination_date: "",
        username: "",
        billingcycle: "Monthly",
        password: "48f#PnX(Dp8t6G",
        paymentmethod: "stripe",
        domainstatus: "Active",
        promoid: "0",
        "configoption[23]": "10",
        "configoption[22]": "135",
        "configoption[14]": "77",
        "modulefields[0]": "935",
        subscriptionid: "",
        overidesuspenduntil: "",
        autoterminatereason: "",
        notes: "",
    });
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
    const CSRF_TOKEN = prompt("1. Perform a POST request with your browser console open, e.g. submit a form.\n",
    "2. Check the request header and copy the value of the token header.\n",
    "3. Paste the token in this window.\n");
    // TODO: LOW PRIORITY. Determine if CSRF token has expired and get a new one if so.

    // TODO: Implement an input and a loop to iterate over a range of services.
    const ranges = prompt("Please enter IDs of services whose prices are to be recalculated:\n",
    "Format: A single service ID for one service only.\n",
    'Use "-" to connect two ends of a range (both ends included).\n',
    'Use "," to separate ranges.\n',
    "Example: 102,1001-1005\n");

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
