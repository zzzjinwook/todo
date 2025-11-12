import { GoogleGenerativeAI } from "@google/generative-ai";

export async function splitGoal(goal, apiKey) {
  if (!apiKey) {
    throw new Error("API 키가 제공되지 않았습니다.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-pro"});

  const prompt = `당신은 사용자의 목표를 주차별 실천 계획으로 세분화해주는 전문가입니다. 다음 목표를 4~6개의 구체적인 하위 목표로 나눠주세요: "${goal}". 각 하위 목표는 "주차" 정보와 "할 일"을 포함해야 합니다. 결과는 반드시 다음 JSON 형식의 배열로 반환해주세요: [{ "week": "1주차", "text": "할 일 1" }, { "week": "1주차", "text": "할 일 2" }]`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    // Clean up the response to extract only the JSON part
    const jsonStringMatch = text.match(/\[.*\]/s);
    if (!jsonStringMatch) {
      throw new Error("API 응답에서 유효한 JSON을 찾을 수 없습니다.");
    }
    const jsonString = jsonStringMatch[0];
    const tasks = JSON.parse(jsonString);

    return tasks.map((task, index) => ({
      id: Date.now() + index, // Use a more unique ID
      ...task,
      completed: false,
    }));
  } catch (error) {
    console.error("Error splitting goal:", error);
    if (error.message.includes('API key not valid')) {
      throw new Error('API 키가 유효하지 않습니다. 설정 페이지에서 올바른 키를 입력해주세요.');
    }
    throw new Error("목표를 쪼개는 중 오류가 발생했습니다. API 키와 네트워크 연결을 확인해주세요.");
  }
}
