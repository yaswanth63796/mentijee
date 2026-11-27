package com.example.Backend.Entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name="users")


public class User {

      @Id

      @GeneratedValue(strategy = GenerationType.IDENTITY)
      private Integer id;

      private String name;
      private String email;
      private String gender;
      private String password;
      private String role;
      private String phone;
      private String targetCategory;




}
