package com.example.camard.AI.service;

import com.example.camard.AI.entity.Analytics;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface AnalyticsService {
    
    Analytics generateDailyAnalytics(LocalDate date);
    
    Analytics getAnalyticsByDate(LocalDate date);
    
    List<Analytics> getAnalyticsByDateRange(LocalDate startDate, LocalDate endDate);
    
    List<Analytics> getLast30DaysAnalytics();
    
    Map<String, Object> getDashboardAnalytics();
    
    Map<String, List<Object>> getChartData(int days);
}
