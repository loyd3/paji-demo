package com.paji.business.config;

import com.paji.common.core.domain.AjaxResult;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public AjaxResult handle(RuntimeException e) {
        return AjaxResult.error(e.getMessage());
    }
}
