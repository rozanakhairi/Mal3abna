
package com.malabna.malabna.config;

import com.malabna.malabna.security.JwtAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;

@Configuration
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    // CORS Configuration
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // Allow Angular frontend to communicate with Spring Boot
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:4200"));

        // Allow HTTP methods
        configuration.setAllowedMethods(
                Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        // Allow request headers, including Authorization for JWT
        configuration.setAllowedHeaders(Arrays.asList("*"));

        // Allow credentials
        configuration.setAllowCredentials(true);

        // Cache preflight response
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    //AUTHORIZATION
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                // Enable CORS
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                //عملناها disable لاننا بنستعمل jwt
                .csrf(csrf -> csrf.disable()) //protection in Spring Security لو حد بعت لينك spam

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS) //تسجيل الدخول المحفوظ كل مرة
                ) //مش محتاجينه لاننا بنستعمل jwt token

                // Handle authentication and authorization errors
                .exceptionHandling(exception -> exception

                        // Handle users who are not authenticated
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.setCharacterEncoding("UTF-8");
                            response.getWriter().write(
                                    "{\"message\":\"Authentication required. Please login.\"}"
                            );
                        })

                        // Handle users who do not have permission
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.setCharacterEncoding("UTF-8");
                            response.getWriter().write(
                                    "{\"message\":\"You do not have permission to access this resource.\"}"
                            );
                        })
                )

                .authorizeHttpRequests(auth -> auth

                        // Allow preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Login and Register كله مسموحله
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/users/register").permitAll()

                        // Allow logged-in users to access their own profile
                        .requestMatchers(HttpMethod.GET, "/api/users/me").authenticated()

                        // Allow everyone to view fields
                        .requestMatchers(HttpMethod.GET, "/api/fields/**").permitAll()

                        // Admin Dashboard
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // Users
                        .requestMatchers("/api/users/**").hasRole("ADMIN")

                        // Fields اللي يقدرو يعدلو عليه
                        .requestMatchers("/api/fields/**")
                        .hasAnyRole("OWNER", "ADMIN")

                        // Bookings
                        .requestMatchers(HttpMethod.POST, "/api/bookings")
                        .hasRole("PLAYER")

                        // اللي يعدلو فالBooking
                        .requestMatchers(HttpMethod.PATCH, "/api/bookings/**")
                        .hasAnyRole("OWNER", "ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/bookings/**")
                        .hasRole("ADMIN")

                        //عرض كل ال booking
                        .requestMatchers(HttpMethod.GET, "/api/bookings")
                        .hasRole("ADMIN")

                        // Allow everyone to view booked slots
                        .requestMatchers(HttpMethod.GET, "/api/bookings/field/*/date").permitAll()

                        //لازم يكون عامل login عشان يحجز
                        .requestMatchers("/api/bookings/**").authenticated()

                        // Any other request
                        .anyRequest().authenticated()
                )

                // Check the JWT token before applying security rules
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
