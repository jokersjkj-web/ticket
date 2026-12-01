package com.ticket.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ticket.entity.InvoiceImage;
import com.ticket.mapper.InvoiceImageMapper;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class InvoiceImageService extends ServiceImpl<InvoiceImageMapper, InvoiceImage> {

    public InvoiceImage findByInvoice(Long invoiceId, Long userId) {
        return this.getOne(new LambdaQueryWrapper<InvoiceImage>()
                .eq(InvoiceImage::getInvoiceId, invoiceId)
                .eq(InvoiceImage::getUserId, userId)
                .last("LIMIT 1"));
    }

    public Set<Long> findInvoiceIdsWithImage(Long userId, List<Long> invoiceIds) {
        if (invoiceIds == null || invoiceIds.isEmpty()) {
            return Collections.emptySet();
        }
        // Only select invoice_id to avoid loading image_data blobs during list queries.
        return this.list(new LambdaQueryWrapper<InvoiceImage>()
                        .select(InvoiceImage::getInvoiceId)
                        .eq(InvoiceImage::getUserId, userId)
                        .in(InvoiceImage::getInvoiceId, invoiceIds))
                .stream()
                .map(InvoiceImage::getInvoiceId)
                .collect(Collectors.toSet());
    }

    public boolean existsByInvoice(Long invoiceId, Long userId) {
        return this.count(new LambdaQueryWrapper<InvoiceImage>()
                .eq(InvoiceImage::getInvoiceId, invoiceId)
                .eq(InvoiceImage::getUserId, userId)) > 0;
    }

    public void removeByInvoice(Long invoiceId, Long userId) {
        this.remove(new LambdaQueryWrapper<InvoiceImage>()
                .eq(InvoiceImage::getInvoiceId, invoiceId)
                .eq(InvoiceImage::getUserId, userId));
    }
}
