// import axios from "axios";

// export async function callLLM(prompt) {
//   const { LLM_ENDPOINT, LLM_API_KEY, LLM_MODEL, LLM_PROVIDER } = process.env;

//   if (!LLM_ENDPOINT || (!LLM_API_KEY && LLM_PROVIDER !== "ollama")) {
//     return JSON.stringify({
//       clarityScore: 0.8,
//       missingInformation: [],
//       ambiguities: [],
//       dependencies: [],
//       questionsForPO: [],
//       riskSummary:
//         "Respuesta mock para pruebas locales (LLM_ENDPOINT o LLM_API_KEY no configurados)"
//     });
//   }

//   try {
//     let payload;
//     const headers = {
//       "Content-Type": "application/json"
//     };

//     if (LLM_API_KEY) {
//       headers.Authorization = `Bearer ${LLM_API_KEY}`;
//     }

//     if (LLM_PROVIDER === "ollama") {
//       payload = {
//         model: LLM_MODEL,
//         prompt,
//         stream: false,
//         options: {
//           temperature: 0.2
//         }
//       };
//     } else {
//       const isChat = /chat\/completions/.test(LLM_ENDPOINT);
//       payload = isChat
//         ? {
//             model: LLM_MODEL,
//             messages: [{ role: "user", content: prompt }],
//             temperature: 0.2
//           }
//         : {
//             model: LLM_MODEL,
//             prompt,
//             temperature: 0.2
//           };
//     }

//     const response = await axios.post(LLM_ENDPOINT, payload, { headers });

//     const data = response.data;
    
//     if (LLM_PROVIDER === "ollama") {
//       return data.response;
//     }

//     const text =
//       data?.choices?.[0]?.message?.content ??
//       data?.choices?.[0]?.text ??
//       data?.text ??
//       data?.output_text;

//     return text ?? JSON.stringify(data);
//   } catch (err) {
//     const status = err.response?.status;
//     const payload =
//       typeof err.response?.data === "string"
//         ? err.response.data
//         : JSON.stringify(err.response?.data);
//     throw new Error(
//       `LLM error ${status ?? "desconocido"}: ${payload ?? err.message}`
//     );
//   }
// }
export async function callLLM(prompt) {
  const response = await fetch(process.env.LLM_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL,
      prompt,
      stream: false
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Ollama error: ${error}`);
  }

  const data = await response.json();
  return data.response;
}
