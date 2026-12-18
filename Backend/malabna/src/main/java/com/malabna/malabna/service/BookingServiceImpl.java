
package com.malabna.malabna.service;

import com.malabna.malabna.dto.BookingRequestDTO;
import com.malabna.malabna.dto.BookingResponseDTO;
import com.malabna.malabna.entity.Booking;
import com.malabna.malabna.entity.Field;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.repository.BookingRepository;
import com.malabna.malabna.repository.FieldRepository;
import com.malabna.malabna.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FieldRepository fieldRepository;

    // Get current logged-in user
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Check if current user is Admin
    private boolean isAdmin() {
        return SecurityContextHolder.getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    // Convert Booking Entity to Response DTO
    private BookingResponseDTO convertToDTO(Booking booking) {

        BookingResponseDTO response = new BookingResponseDTO();

        response.setId(booking.getId());
        response.setPlayerId(booking.getPlayer().getId());
        response.setFieldId(booking.getField().getId());
        response.setFieldName(booking.getField().getName());
        response.setBookingDate(booking.getBookingDate());
        response.setStartTime(booking.getStartTime());
        response.setEndTime(booking.getEndTime());
        response.setStatus(booking.getStatus());

        return response;
    }

    // Get all bookings
    @Override
    public List<BookingResponseDTO> getAllBookings() {

        if (!isAdmin()) {
            throw new AccessDeniedException("Only Admin can view all bookings");
        }

        return bookingRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get booking by ID
    @Override
    public BookingResponseDTO getBookingById(Long id) {

        Booking booking = bookingRepository.findById(id).orElse(null);

        if (booking == null) {
            return null;
        }

        User currentUser = getCurrentUser();

        if (!isAdmin()
                && !booking.getPlayer().getId().equals(currentUser.getId())
                && !booking.getField().getOwner().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("You cannot view this booking");
        }

        return convertToDTO(booking);
    }

    // Get bookings by player
    @Override
    public List<BookingResponseDTO> getBookingsByPlayer(Long playerId) {

        User currentUser = getCurrentUser();

        if (!isAdmin() && !currentUser.getId().equals(playerId)) {
            throw new AccessDeniedException("You can only view your bookings");
        }

        return bookingRepository.findByPlayerId(playerId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get bookings by owner
    @Override
    public List<BookingResponseDTO> getBookingsByOwner(Long ownerId) {

        User currentUser = getCurrentUser();

        if (!isAdmin() && !currentUser.getId().equals(ownerId)) {
            throw new AccessDeniedException("You can only view your field bookings");
        }

        return bookingRepository.findByField_Owner_Id(ownerId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Create new booking
    @Override
    public BookingResponseDTO createBooking(BookingRequestDTO request) {

        // Get player from logged-in account, not from request
        User player = getCurrentUser();

        if (!"PLAYER".equals(player.getRole())) {
            throw new AccessDeniedException("Only players can create bookings");
        }

        Field field = fieldRepository.findById(request.getFieldId()).orElse(null);

        if (field == null) {
            throw new RuntimeException("Field not found");
        }

        if (!Boolean.TRUE.equals(field.getAvailable())) {
            throw new RuntimeException("Field is not available");
        }

        if (request.getBookingDate() == null ||
                request.getStartTime() == null ||
                request.getEndTime() == null) {
            throw new RuntimeException("Booking date and times are required");
        }

        if (request.getBookingDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Booking date cannot be in the past");
        }

        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new RuntimeException("End time must be after start time");
        }

        // Check for overlapping bookings
        boolean alreadyBooked = bookingRepository
                .existsByField_IdAndBookingDateAndStatusInAndStartTimeLessThanAndEndTimeGreaterThan(
                        field.getId(),
                        request.getBookingDate(),
                        Arrays.asList("PENDING", "APPROVED"),
                        request.getEndTime(),
                        request.getStartTime()
                );

        if (alreadyBooked) {
            throw new RuntimeException("This field is already booked at this time");
        }

        Booking booking = new Booking();

        booking.setPlayer(player);
        booking.setField(field);
        booking.setBookingDate(request.getBookingDate());
        booking.setStartTime(request.getStartTime());
        booking.setEndTime(request.getEndTime());
        booking.setStatus("PENDING");

        Booking savedBooking = bookingRepository.save(booking);

        return convertToDTO(savedBooking);
    }

    // Approve or reject booking
    @Override
    public BookingResponseDTO updateBookingStatus(Long id, String status) {

        Booking booking = bookingRepository.findById(id).orElse(null);

        if (booking == null) {
            return null;
        }

        if (!isAdmin()) {
            User currentUser = getCurrentUser();

            if (!"OWNER".equals(currentUser.getRole())
                    || !booking.getField().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You cannot update this booking");
            }
        }

        if (status == null ||
                (!status.equalsIgnoreCase("APPROVED") &&
                        !status.equalsIgnoreCase("REJECTED"))) {
            throw new RuntimeException("Status must be APPROVED or REJECTED");
        }

        booking.setStatus(status.toUpperCase());

        return convertToDTO(bookingRepository.save(booking));
    }

    // Delete booking
    @Override
    public void deleteBooking(Long id) {

        if (!isAdmin()) {
            throw new AccessDeniedException("Only Admin can delete bookings");
        }

        bookingRepository.deleteById(id);
    }
}
