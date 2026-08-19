async function sendNotification(pushToken: string, title: string, body: string) {
    console.log("INVIO NOTIFICA A:", pushToken);
    
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({
            to: pushToken,
            title,
            body
        })
    });

    const data = await response.json();

    console.log("RISPOSTA EXPO:", data);

    if (!response.ok) {
        throw new Error("Errore nell'invio della notifica");
    }
    

    return data;
}

export default {
    sendNotification
}