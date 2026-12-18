
package com.malabna.malabna.repository;

import com.malabna.malabna.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Get bookings made by a player
    List<Booking> findByPlayerId(Long playerId);

    // Get bookings for fields belonging to an owner
    List<Booking> findByField_Owner_Id(Long ownerId);

    // Check if the field has an overlapping booking
    boolean existsByField_IdAndBookingDateAndStatusInAndStartTimeLessThanAndEndTimeGreaterThan(
            Long fieldId,
            LocalDate bookingDate,
            List<String> statuses,
            LocalTime endTime,
            LocalTime startTime
    );
}
