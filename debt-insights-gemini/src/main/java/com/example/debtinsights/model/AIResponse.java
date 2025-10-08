package com.example.debtinsights.model;

public class AIResponse {
    private String insights;
    private String error;

    public AIResponse(String insights) {
        this.insights = insights;
    }

    public AIResponse(String insights, String error) {
        this.insights = insights;
        this.error = error;
    }

    public String getInsights() {
        return insights;
    }

    public String getError() {
        return error;
    }
}

