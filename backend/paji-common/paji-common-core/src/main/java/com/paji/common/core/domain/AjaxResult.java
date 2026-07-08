package com.paji.common.core.domain;

import java.util.HashMap;
import java.util.Map;

/**
 * 若依风格统一响应体
 */
public class AjaxResult extends HashMap<String, Object> {

    public static final String CODE = "code";
    public static final String MSG = "msg";
    public static final String DATA = "data";

    public AjaxResult() {
    }

    public AjaxResult(int code, String msg, Object data) {
        super.put(CODE, code);
        super.put(MSG, msg);
        if (data != null) {
            super.put(DATA, data);
        }
    }

    public static AjaxResult success() {
        return success("操作成功");
    }

    public static AjaxResult success(Object data) {
        return success("操作成功", data);
    }

    public static AjaxResult success(String msg, Object data) {
        return new AjaxResult(200, msg, data);
    }

    public static AjaxResult error(String msg) {
        return new AjaxResult(500, msg, null);
    }

    public static AjaxResult error(int code, String msg) {
        return new AjaxResult(code, msg, null);
    }

    public static AjaxResult unauthorized(String msg) {
        return new AjaxResult(401, msg, null);
    }

    @Override
    public AjaxResult put(String key, Object value) {
        super.put(key, value);
        return this;
    }

    public int getCode() {
        return (int) get(CODE);
    }

    public Object getData() {
        return get(DATA);
    }
}
