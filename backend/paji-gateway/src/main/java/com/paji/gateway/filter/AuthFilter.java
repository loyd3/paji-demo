package com.paji.gateway.filter;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.paji.common.core.constant.SecurityConstants;
import com.paji.common.core.domain.AjaxResult;
import com.paji.common.core.utils.JwtUtils;
import io.jsonwebtoken.Claims;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Set;

/**
 * 网关 JWT 鉴权（若依风格白名单 + Token 校验）
 */
@Component
public class AuthFilter implements GlobalFilter, Ordered {

    private static final Set<String> WHITE_LIST = Set.of(
            "/auth/login",
            "/api/catalog/products",
            "/api/catalog/templates",
            "/api/catalog/stickers"
    );

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        if (isWhiteListed(path)) {
            return chain.filter(exchange);
        }

        String token = resolveToken(exchange.getRequest());
        if (token == null) {
            return unauthorized(exchange, "未登录或 Token 已失效");
        }

        try {
            Claims claims = JwtUtils.parseToken(token);
            if (JwtUtils.isExpired(claims)) {
                return unauthorized(exchange, "Token 已过期");
            }

            ServerHttpRequest request = exchange.getRequest().mutate()
                    .header(SecurityConstants.USER_ID, String.valueOf(claims.get(SecurityConstants.USER_ID)))
                    .header(SecurityConstants.USERNAME, String.valueOf(claims.get(SecurityConstants.USERNAME)))
                    .header(SecurityConstants.ROLE, String.valueOf(claims.get(SecurityConstants.ROLE)))
                    .build();
            return chain.filter(exchange.mutate().request(request).build());
        } catch (Exception e) {
            return unauthorized(exchange, "Token 无效");
        }
    }

    private boolean isWhiteListed(String path) {
        if (WHITE_LIST.contains(path)) {
            return true;
        }
        return path.startsWith("/actuator");
    }

    private String resolveToken(ServerHttpRequest request) {
        String header = request.getHeaders().getFirst(SecurityConstants.TOKEN_HEADER);
        if (header != null && header.startsWith(SecurityConstants.TOKEN_PREFIX)) {
            return header.substring(SecurityConstants.TOKEN_PREFIX.length());
        }
        return null;
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange, String msg) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);
        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(AjaxResult.unauthorized(msg));
        } catch (JsonProcessingException e) {
            bytes = "{\"code\":401,\"msg\":\"unauthorized\"}".getBytes(StandardCharsets.UTF_8);
        }
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -100;
    }
}
