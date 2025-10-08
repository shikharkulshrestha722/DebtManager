package com.example.debtinsights.service;

import com.example.debtinsights.model.Debt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Service
public class DebtService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    // ✅ Correct Gemini 2.5 endpoint
    private final WebClient webClient = WebClient.create(
            "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent"
    );

    public String analyzeDebts(List<Debt> debts) {
        try {
            if (geminiApiKey == null || geminiApiKey.isEmpty()) {
                throw new RuntimeException("GEMINI_API_KEY not configured");
            }

            // Build summary text
            StringBuilder debtSummary = new StringBuilder();
            for (Debt debt : debts) {
                debtSummary.append("- ")
                        .append(debt.getTitle())
                        .append(": ₹").append(debt.getRemainingAmount())
                        .append(" remaining, ")
                        .append(debt.getInterestRate()).append("% interest, minimum ₹")
                        .append(debt.getMinimumPayment())
                        .append("\n");
            }

            String prompt = String.format(
                    "As a financial advisor, analyze these debts and provide actionable recommendations:\n\n%s\n\n"
                            + "Provide:\n"
                            + "1. Priority order for paying off debts (consider interest rates and balances)\n"
                            + "2. Recommended payment strategy (avalanche vs snowball)\n"
                            + "3. Estimated time to become debt-free\n"
                            + "4. Money-saving tips\n\n"
                            + "Keep the response concise and actionable (max 300 words).",
                    debtSummary
            );

            // Prepare request body
            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    )
            );

            // Send request to Gemini
            Map<String, Object> response = webClient.post()
                    .uri(uriBuilder -> uriBuilder.queryParam("key", geminiApiKey).build())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .onErrorResume(e -> {
                        e.printStackTrace();
                        return Mono.just(Map.of("error", e.getMessage()));
                    })
                    .block();

            if (response == null) return "No response from Gemini API.";

            // Parse result
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                if (parts != null && !parts.isEmpty()) {
                    return (String) parts.get(0).get("text");
                }
            }

            return "No insights found in Gemini API response.";
        } catch (Exception e) {
            e.printStackTrace();
            return "Error analyzing debts: " + e.getMessage();
        }
    }
}



