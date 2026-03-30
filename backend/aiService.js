// backend/aiService.js
const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');

// Initialiseer met de API key uit de .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyseerGesprek(transcriptie) {
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: SchemaType.OBJECT,
                properties: {
                    geschatte_escalatie: {
                        type: SchemaType.STRING,
                        description: "Kies uitsluitend uit: Groen, Geel, Rood",
                    },
                    wat_ging_goed: {
                        type: SchemaType.STRING,
                        description: "1 of 2 zinnen over de positieve inzet van de agent of de de-escalerende elementen.",
                    },
                    aandachtspunten: {
                        type: SchemaType.STRING,
                        description: "Waar escaleerde de communicatie, of waar miste de agent een kans op verbinding?",
                    },
                    concrete_tips: {
                        type: SchemaType.ARRAY,
                        items: { type: SchemaType.STRING },
                        description: "2 of 3 korte, actiegerichte tips voor de agent, gebaseerd op de LEAP-methode (Listen, Empathize, Agree, Partner).",
                    }
                },
                required: ["geschatte_escalatie", "wat_ging_goed", "aandachtspunten", "concrete_tips"]
            }
        }
    });

    const prompt = `Je bent een expert in crisiscommunicatie en de-escalatie voor de politie (project Care+).
    Analyseer de volgende transcriptie van een interactie tussen een agent en een persoon met verward gedrag.
    Focus op de-escalatie, controlebehoud zonder dominantie, en de LEAP-methode.
    Geef objectieve, steunende, maar direct toepasbare feedback voor de "After-action review".
    
    Transcriptie van het incident:
    """${transcriptie}"""`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        
        return JSON.parse(response.text());
    } catch (error) {
        console.error("❌ Fout in AI generatie:", error);
        throw error; 
    }
}

module.exports = { analyseerGesprek };