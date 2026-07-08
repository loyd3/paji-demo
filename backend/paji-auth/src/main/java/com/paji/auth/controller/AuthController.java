package com.paji.auth.controller;

import com.paji.auth.domain.SysUser;
import com.paji.auth.repository.SysUserRepository;
import com.paji.common.core.constant.SecurityConstants;
import com.paji.common.core.domain.AjaxResult;
import com.paji.common.core.utils.JwtUtils;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final SysUserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthController(SysUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/login")
    public AjaxResult login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");

        SysUser user = userRepository.findByUsername(username)
                .orElse(null);
        if (user == null || !"0".equals(user.getStatus())) {
            return AjaxResult.error("用户不存在或已停用");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            return AjaxResult.error("用户名或密码错误");
        }

        String token = JwtUtils.createToken(user.getUserId(), user.getUsername(), user.getRole());
        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("username", user.getUsername());
        data.put("nickName", user.getNickName());
        data.put("role", user.getRole());
        return AjaxResult.success("登录成功", data);
    }

    @GetMapping("/info")
    public AjaxResult info(@RequestHeader(SecurityConstants.USER_ID) String userIdStr) {
        Long userId = Long.parseLong(userIdStr);
        return userRepository.findById(userId)
                .map(u -> AjaxResult.success(Map.of(
                        "userId", u.getUserId(),
                        "username", u.getUsername(),
                        "nickName", u.getNickName(),
                        "role", u.getRole())))
                .orElse(AjaxResult.error("用户不存在"));
    }
}
