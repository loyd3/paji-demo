package com.paji.auth.config;

import com.paji.auth.domain.SysUser;
import com.paji.auth.repository.SysUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 确保演示账号密码可用（123456）
 * SQL 中预置的 BCrypt 哈希曾不匹配，启动时自动校正
 */
@Component
public class AuthDataInitializer implements CommandLineRunner {

    private static final String DEMO_PASSWORD = "123456";

    private final SysUserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthDataInitializer(SysUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        ensureUser("admin", "运营管理员", "admin");
        ensureUser("otaku", "谷圈用户", "user");
    }

    private void ensureUser(String username, String nickName, String role) {
        SysUser user = userRepository.findByUsername(username).orElseGet(SysUser::new);
        boolean isNew = user.getUserId() == null;

        user.setUsername(username);
        user.setNickName(nickName);
        user.setRole(role);
        user.setStatus("0");

        if (isNew || !passwordEncoder.matches(DEMO_PASSWORD, user.getPassword())) {
            user.setPassword(passwordEncoder.encode(DEMO_PASSWORD));
        }

        userRepository.save(user);
    }
}
