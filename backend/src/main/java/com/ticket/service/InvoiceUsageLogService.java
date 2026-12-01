package com.ticket.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ticket.entity.InvoiceUsageLog;
import com.ticket.mapper.InvoiceUsageLogMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InvoiceUsageLogService extends ServiceImpl<InvoiceUsageLogMapper, InvoiceUsageLog> {

    public List<InvoiceUsageLog> listByInvoice(Long invoiceId, Long userId) {
        return this.list(new LambdaQueryWrapper<InvoiceUsageLog>()
                .eq(InvoiceUsageLog::getInvoiceId, invoiceId)
                .eq(InvoiceUsageLog::getUserId, userId)
                .orderByDesc(InvoiceUsageLog::getCreatedAt)
                .orderByDesc(InvoiceUsageLog::getId));
    }

    public InvoiceUsageLog findOwned(Long logId, Long invoiceId, Long userId) {
        return this.getOne(new LambdaQueryWrapper<InvoiceUsageLog>()
                .eq(InvoiceUsageLog::getId, logId)
                .eq(InvoiceUsageLog::getInvoiceId, invoiceId)
                .eq(InvoiceUsageLog::getUserId, userId)
                .last("LIMIT 1"));
    }

    public void removeByInvoice(Long invoiceId, Long userId) {
        this.remove(new LambdaQueryWrapper<InvoiceUsageLog>()
                .eq(InvoiceUsageLog::getInvoiceId, invoiceId)
                .eq(InvoiceUsageLog::getUserId, userId));
    }
}
