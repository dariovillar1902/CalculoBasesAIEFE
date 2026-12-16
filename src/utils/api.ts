import axios from "axios";

// Nombre que marca los errores cuyo mensaje viene del backend (ProblemDetails.detail)
// y por lo tanto se pueden mostrar tal cual al usuario.
export const API_PROBLEM_ERROR = "ApiProblem";

const api = axios.create({
  baseURL: "https://calculobasesaie.onrender.com/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

// Si la API responde con ProblemDetails (por ejemplo, 422 cuando los datos de la base
// no permiten calcularla), usamos su "detail" como mensaje del error.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const data: unknown = error.response?.data;
      const detail =
        data && typeof data === "object" && "detail" in data ? data.detail : undefined;
      if (typeof detail === "string" && detail.length > 0) {
        error.message = detail;
        error.name = API_PROBLEM_ERROR;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
