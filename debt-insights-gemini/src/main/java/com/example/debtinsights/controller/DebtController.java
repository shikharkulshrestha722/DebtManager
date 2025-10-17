package com.example.debtinsights.controller;

import com.example.debtinsights.model.Debt;
import com.example.debtinsights.model.User;
import com.example.debtinsights.repository.DebtRepository;
import com.example.debtinsights.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:8081")
public class DebtController {

    @Autowired
    private DebtRepository debtRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${gemini.api.key}")
    private String apiKey;

    //  Fetch all debts for a specific user
    @GetMapping("/debts/{userId}")
    public ResponseEntity<List<Debt>> getDebtsByUser(@PathVariable Long userId) {
        List<Debt> debts = debtRepository.findByUserId(userId);
        return ResponseEntity.ok(debts);
    }

    //  Add new debt for a user
    @PostMapping("/debts/add")
    public ResponseEntity<?> addDebt(@RequestBody Map<String, Object> debtData) {
        try {
            Long userId = Long.parseLong(debtData.get("userId").toString());
            User user = userRepository.findById(userId).orElse(null);

            if (user == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid user ID"));
            }

            Debt debt = new Debt(
                    debtData.get("title").toString(),
                    Double.parseDouble(debtData.get("totalAmount").toString()),
                    Double.parseDouble(debtData.get("remainingAmount").toString()),
                    debtData.get("interestRate") != null ? Double.parseDouble(debtData.get("interestRate").toString()) : null,
                    debtData.get("minimumPayment") != null ? Double.parseDouble(debtData.get("minimumPayment").toString()) : null,
                    debtData.get("creditor") != null ? debtData.get("creditor").toString() : null,
                    user
            );

            Debt saved = debtRepository.save(debt);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    //  Gemini AI Insights
    @PostMapping("/debt-insights")
    public ResponseEntity<Map<String, Object>> analyzeDebts(@RequestBody Map<String, Object> request) {
        try {
            List<Map<String, Object>> debts = (List<Map<String, Object>>) request.get("debts");

            if (debts == null || debts.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Debts list is empty or missing"));
            }

            StringBuilder prompt = new StringBuilder();
            prompt.append("As a financial advisor, analyze these debts and provide actionable recommendations:\n\n");
            for (Map<String, Object> d : debts) {
                prompt.append("• ").append(d.get("title"))
                        .append(" — Remaining: ").append(d.get("remaining_amount"))
                        .append(", Interest: ").append(d.get("interest_rate"))
                        .append("%, Min Payment: ").append(d.get("minimum_payment"))
                        .append("\n");
            }
            prompt.append("\nProvide:\n1. Priority order for paying off debts\n");
            prompt.append("2. Recommended payment strategy (avalanche vs snowball)\n");
            prompt.append("3. Estimated time to become debt-free\n");
            prompt.append("4. Money-saving tips\n");
            prompt.append("Keep response concise and under 300 words.");

            if (apiKey == null || apiKey.isEmpty()) {
                return ResponseEntity.internalServerError().body(Map.of("error", "Gemini API key not configured"));
            }

            String jsonBody = """
            {
              "contents": [{
                "parts": [{
                  "text": "%s"
                }]
              }]
            }
            """.formatted(prompt.toString().replace("\"", "\\\""));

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
