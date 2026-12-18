
package com.malabna.malabna.service;

import com.malabna.malabna.dto.RegisterRequestDTO;
import com.malabna.malabna.dto.UserResponseDTO;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null); //عشان فال repository عملاها optional
    }
    // register new user
    @Override
    public UserResponseDTO registerUser(RegisterRequestDTO request) {
        //نتاكد ان الايميل اول مرة يسجل
        if (userRepository.existsByEmail(request.getEmail())) { //بنجيب الايميل اللي سجل بيه
            throw new RuntimeException("Email already exists"); //لو موجود يبعت المسج دي
        }

        // convert to upperCase
        String role = request.getRole().toUpperCase();

        // Make sure the role is PLAYER or OWNER only
        if (!role.equals("PLAYER") && !role.equals("OWNER")) {
            throw new RuntimeException("Invalid role");
        }
        // create new user
        User user = new User();

        //نحط البيانات
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(role);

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

        return response;
    }

    @Override
    public User updateUser(Long id, User user) {

        User existingUser = userRepository.findById(id).orElse(null);

        if (existingUser == null) { //لو متخزنة ب null يرجع null
            return null;
        }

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
        userRepository.deleteById(id);
    }
}
