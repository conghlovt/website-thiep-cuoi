package vn.thiepcuoi.order.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import vn.thiepcuoi.order.entity.PricingOrderEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PricingOrderRepository extends JpaRepository<PricingOrderEntity, UUID> {

    Optional<PricingOrderEntity> findByIdAndUserId(UUID id, UUID userId);

    List<PricingOrderEntity> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<PricingOrderEntity> findByTransactionRef(String transactionRef);
}

