package com.example.debtinsights.model;

public class Debt {
    private String title;
    private double remainingAmount;
    private double interestRate;
    private double minimumPayment;

    public Debt() {}

    public Debt(String title, double remainingAmount, double interestRate, double minimumPayment) {
        this.title = title;
        this.remainingAmount = remainingAmount;
        this.interestRate = interestRate;
        this.minimumPayment = minimumPayment;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public double getRemainingAmount() {
        return remainingAmount;
    }

    public void setRemainingAmount(double remainingAmount) {
        this.remainingAmount = remainingAmount;
    }

    public double getInterestRate() {
        return interestRate;
    }

    public void setInterestRate(double interestRate) {
        this.interestRate = interestRate;
    }

    public double getMinimumPayment() {
        return minimumPayment;
    }

    public void setMinimumPayment(double minimumPayment) {
        this.minimumPayment = minimumPayment;
    }
}

