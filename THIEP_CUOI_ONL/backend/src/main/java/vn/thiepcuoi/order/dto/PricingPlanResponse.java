package vn.thiepcuoi.order.dto;

import java.math.BigDecimal;
import java.util.List;

public record PricingPlanResponse(
        String code,
        String name,
        BigDecimal priceVnd,
        String originalPriceVnd,
        String durationDays,
        boolean isPopular,
        String description,
        List<String> features
) {}
