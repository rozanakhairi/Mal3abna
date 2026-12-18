
package com.malabna.malabna.service;

import com.malabna.malabna.dto.RegisterRequestDTO;
import com.malabna.malabna.dto.UserResponseDTO;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.repository.UserRepository;
import com.malabna.malabna.repository.FieldRepository;
import com.malabna.malabna.repository.BookingRepository;
import com.malabna.malabna.exception.NotFoundException;
import com.malabna.malabna.exception.ConflictException;
import com.malabna.malabna.exception.BadRequestException;
import com.malabna.malabna.exception.UnauthorizedException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private FieldRepository fieldRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("User not found")); //عشان فال repository عملاها optional
    }

    // Get current logged-in user
    @Override
    public UserResponseDTO getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getPrincipal().equals("anonymousUser")) {
            throw new UnauthorizedException("Authentication required");
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new NotFoundException("User not found"));

        UserResponseDTO response = new UserResponseDTO();
        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole());
        response.setStatus(user.getStatus());

        return response;
    }

    // register new user
    @Override
    public UserResponseDTO registerUser(RegisterRequestDTO request) {
        //نتاكد ان الايميل اول مرة يسجل
        if (userRepository.existsByEmail(request.getEmail())) { //بنجيب الايميل اللي سجل بيه
            throw new ConflictException("Email already exists"); //لو موجود يبعت المسج دي
        }

        // convert to upperCase
        String role = request.getRole().toUpperCase();

        // Make sure the role is PLAYER or OWNER only
        if (!role.equals("PLAYER") && !role.equals("OWNER")) {
            throw new BadRequestException("Invalid role");
        }
        // create new user
        User user = new User();

        //نحط البيانات
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(role);

        // Set account status based on user role
        if (role.equals("OWNER")) {
            user.setStatus("PENDING");
        } else {
            user.setStatus("ACTIVE");
        }

        //بعد م جطيناهن فاليوزر نوديهم لل repository عشان نحفظهم ف my sql
        User savedUser = userRepository.save(user);

        //هنا بقا عايزين نرجع الباينات لل response (بعمل  object )
        UserResponseDTO response = new UserResponseDTO();
        // without password
        response.setId(savedUser.getId());
        response.setFullName(savedUser.getFullName());
        response.setEmail(savedUser.getEmail());
        response.setPhone(savedUser.getPhone());
        response.setRole(savedUser.getRole());
        response.setStatus(savedUser.getStatus());

        return response;
    }

    @Override
    public User updateUser(Long id, User user) {

        User existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("User not found"));

        existingUser.setFullName(user.getFullName());
        existingUser.setEmail(user.getEmail());
        existingUser.setPhone(user.getPhone());

        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        existingUser.setRole(user.getRole());

        return userRepository.save(existingUser);
    }

    @Override
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("User not found"));

        // Check if the owner still has fields
        if ("OWNER".equals(user.getRole()) &&
                fieldRepository.existsByOwnerId(id)) {
            throw new ConflictException(
                    "Cannot delete this owner because they still have fields"
            );
        }

        // Check if the player still has bookings
        if ("PLAYER".equals(user.getRole()) &&
                bookingRepository.existsByPlayerId(id)) {
            throw new ConflictException(
                    "Cannot delete this player because they still have bookings"
            );
        }

        userRepository.delete(user);
    }

    @Override
    public UserResponseDTO updateUserStatus(Long id, String status) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("User not found"));

        String newStatus = status.toUpperCase();

        if (!newStatus.equals("ACTIVE")
                && !newStatus.equals("PENDING")
                && !newStatus.equals("SUSPENDED")) {
            throw new BadRequestException(
                    "Invalid status. Allowed values: ACTIVE, PENDING, SUSPENDED"
            );
        }

        user.setStatus(newStatus);

        User savedUser = userRepository.save(user);

        UserResponseDTO response = new UserResponseDTO();
        response.setId(savedUser.getId());
        response.setFullName(savedUser.getFullName());
        response.setEmail(savedUser.getEmail());
        response.setPhone(savedUser.getPhone());
        response.setRole(savedUser.getRole());
        response.setStatus(savedUser.getStatus());

        return response;
    }
}
