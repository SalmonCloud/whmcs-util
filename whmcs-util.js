// Due to the lack of control structure,
// the current one only works with Roger's traffic bot VPS page.
// Visit the URL below and test the script in your browser console.
//
// https://billing.salmoncloud.co.uk/7yUbERQ2Em9V49zN/clientsservices.php?id=1003
//

const TARGET_URL_PREFIX = "https://billing.salmoncloud.co.uk/7yUbERQ2Em9V49zN/clientsservices.php?id=";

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
    const html = await sendGetRequest(serviceId);
    const payload = await buildPayload(html, csrfToken);
    await sendPostRequest(serviceId, payload);
}
