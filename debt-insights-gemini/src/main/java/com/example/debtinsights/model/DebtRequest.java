package com.example.debtinsights.model;

import java.util.List;
import java.util.Map;

public class DebtRequest {
    private List<Map<String, Object>> debts;

    public List<Map<String, Object>> getDebts() {
        return debts;
    }

    public void setDebts(List<Map<String, Object>> debts) {
        this.debts = debts;
    }
}

