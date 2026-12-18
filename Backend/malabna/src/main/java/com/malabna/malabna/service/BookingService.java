
package com.malabna.malabna.service;

import com.malabna.malabna.dto.BookingRequestDTO;
import com.malabna.malabna.dto.BookingResponseDTO;
import com.malabna.malabna.dto.BookedSlotDTO;
import java.time.LocalDate;
import java.util.List;

public interface BookingService {

    // Get all bookings
    List<BookingResponseDTO> getAllBookings();

    // Get booking by ID
    BookingResponseDTO getBookingById(Long id);

    // Get bookings by player
    List<BookingResponseDTO> getBookingsByPlayer(Long playerId);

    // Get bookings by owner
    List<BookingResponseDTO> getBookingsByOwner(Long ownerId);

    // Create new booking
    BookingResponseDTO createBooking(BookingRequestDTO request);

    // Approve or reject booking
    BookingResponseDTO updateBookingStatus(Long id, String status);

    // Delete booking
    void deleteBooking(Long id);

    // Get booked slots for a field on a specific date
    List<BookedSlotDTO> getBookedSlots(Long fieldId, LocalDate date);

}
