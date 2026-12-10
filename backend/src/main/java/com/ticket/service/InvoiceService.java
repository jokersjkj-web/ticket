package com.ticket.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ticket.entity.Invoice;
import com.ticket.mapper.InvoiceMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class InvoiceService extends ServiceImpl<InvoiceMapper, Invoice> {

    public List<Invoice> listByCondition(Long userId, String keyword, String usageStatus) {
        LambdaQueryWrapper<Invoice> wrapper = new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getUserId, userId);

        if (StringUtils.hasText(keyword)) {
            String trimmed = keyword.trim();
            wrapper.and(q -> q.like(Invoice::getInvoiceNo, trimmed)
                    .or().like(Invoice::getProductName, trimmed)
                    .or().like(Invoice::getSpecification, trimmed)
                    .or().like(Invoice::getUnit, trimmed)
                    .or().like(Invoice::getRemark, trimmed));
        }

        if (StringUtils.hasText(usageStatus)) {
            wrapper.eq(Invoice::getUsageStatus, usageStatus.trim().toUpperCase());
        }

        wrapper.orderByDesc(Invoice::getCreatedAt)
                .orderByDesc(Invoice::getId);
        return this.list(wrapper);
    }

    public Invoice findOwned(Long id, Long userId) {
        return this.getOne(new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getId, id)
                .eq(Invoice::getUserId, userId)
                .last("LIMIT 1"));
    }
}
