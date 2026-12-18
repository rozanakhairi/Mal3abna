
package com.malabna.malabna.controller;

import com.malabna.malabna.dto.BookingRequestDTO;
import com.malabna.malabna.dto.BookingResponseDTO;
import com.malabna.malabna.service.BookingService;
import com.malabna.malabna.dto.BookedSlotDTO;
import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // Get all bookings (Admin only)
    @GetMapping
    public List<BookingResponseDTO> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // Get booking by ID
    @GetMapping("/{id}")
    public BookingResponseDTO getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    // Get bookings by player
    @GetMapping("/player/{playerId}")
    public List<BookingResponseDTO> getBookingsByPlayer(@PathVariable Long playerId) {
        return bookingService.getBookingsByPlayer(playerId);
    }

    // Get bookings by owner
    @GetMapping("/owner/{ownerId}")
    public List<BookingResponseDTO> getBookingsByOwner(@PathVariable Long ownerId) {
        return bookingService.getBookingsByOwner(ownerId);
    }

    // Create new booking
    @PostMapping
    public BookingResponseDTO createBooking(@RequestBody BookingRequestDTO request) {
        return bookingService.createBooking(request);
    }

    // Get booked slots for a field on a specific date
    @GetMapping("/field/{fieldId}/date")
    public List<BookedSlotDTO> getBookedSlots(
            @PathVariable Long fieldId,
            @RequestParam LocalDate date) {
        return bookingService.getBookedSlots(fieldId, date);
    }


    // Approve or reject booking
    @PatchMapping("/{id}/status")
    public BookingResponseDTO updateBookingStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return bookingService.updateBookingStatus(id, status);
    }

    // Delete booking (Admin only)
    @DeleteMapping("/{id}")
    public void deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
    }
}
