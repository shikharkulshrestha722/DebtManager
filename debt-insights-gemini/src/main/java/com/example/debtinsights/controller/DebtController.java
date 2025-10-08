package com.example.debtinsights.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:8081")
@RestController
@RequestMapping("/api")
public class DebtController {

    @Value("${gemini.api.key}")
    private String apiKey;

    @PostMapping("/debt-insights")
    public ResponseEntity<Map<String, Object>> analyzeDebts(@RequestBody Map<String, Object> request) {
        try {
            List<Map<String, Object>> debts = (List<Map<String, Object>>) request.get("debts");

            if (debts == null || debts.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Debts list is empty or missing"));
            }

            // Build the prompt
            StringBuilder prompt = new StringBuilder();
            prompt.append("As a financial advisor, analyze these debts and provide actionable recommendations:\n\n");
            for (Map<String, Object> d : debts) {
                prompt.append("• ").append(d.get("title"))
                        .append(" — Remaining: ").append(d.get("remaining_amount"))
                        .append(", Interest: ").append(d.get("interest_rate"))
                        .append("%, Min Payment: ").append(d.get("minimum_payment"))
                        .append("\n");
            }
            prompt.append("\nProvide:\n1. Priority order for paying off debts (consider interest rates and balances)\n");
            prompt.append("2. Recommended payment strategy (avalanche vs snowball)\n");
            prompt.append("3. Estimated time to become debt-free\n");
            prompt.append("4. Money-saving tips\n");
            prompt.append("Keep response concise and under 300 words.");

            if (apiKey == null || apiKey.isEmpty()) {
                return ResponseEntity.internalServerError().body(Map.of("error", "GEMINI_API_KEY not configured"));
            }

            // Build request body for Gemini
            String jsonBody = """
            {
              "contents": [{
                "parts": [{
                  "text": "%s"
                }]
              }]
            }
            """.formatted(prompt.toString().replace("\"", "\\\""));

            // Send request to Gemini
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + apiKey))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = client.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            String responseBody = response.body();

            String insights = responseBody.contains("\"text\"")
                    ? responseBody.split("\"text\":")[1].split("\"")[1]
                    : "AI response unavailable";

            return ResponseEntity.ok(Map.of("insights", insights));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}


