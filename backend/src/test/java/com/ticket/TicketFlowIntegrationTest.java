package com.ticket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:ticket_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1"
})
class TicketFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullInvoicePartialUsageLifecycle() throws Exception {
        // 1. Unauthenticated request is blocked by Sa-Token
        mockMvc.perform(get("/api/invoices"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));

        // 2. Register user A
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "alice",
                                  "password": "password123",
                                  "nickname": "Alice"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andReturn();
        String tokenA = objectMapper.readTree(regResult.getResponse().getContentAsString())
                .path("data").path("token").asText();
        assertThat(tokenA).isNotBlank();

        // 3. Create an invoice of 500.00
        MvcResult createResult = mockMvc.perform(post("/api/invoices")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "invoiceNo": "INV-20261201-001",
                                  "title": "北京出差高铁票",
                                  "sellerName": "中国铁路",
                                  "category": "交通",
                                  "amount": 500.00,
                                  "invoiceDate": "2026-12-01",
                                  "remark": "年度复盘差旅"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usageStatus").value("UNUSED"))
                .andExpect(jsonPath("$.data.remainingAmount").value(500.00))
                .andReturn();
        long invoiceId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 4. Partial usage: use 180.50 first
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "useAmount": 180.50,
                                  "remark": "12月第一次报销"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usedAmount").value(180.50))
                .andExpect(jsonPath("$.data.remainingAmount").value(319.50))
                .andExpect(jsonPath("$.data.usageStatus").value("PARTIAL"));

        // 5. Over-usage should be rejected
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "useAmount": 400.00,
                                  "remark": "超额测试"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        // 6. Shrinking total amount below used amount should be rejected
        mockMvc.perform(put("/api/invoices/{id}", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "invoiceNo": "INV-20261201-001",
                                  "title": "北京出差高铁票",
                                  "sellerName": "中国铁路",
                                  "category": "交通",
                                  "amount": 100.00,
                                  "invoiceDate": "2026-12-01"
                                }
                                """))
                .andExpect(status().isBadRequest());

        // 7. Second partial usage: use 119.50 (total used = 300.00)
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "useAmount": 119.50,
                                  "remark": "12月第二次报销"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usedAmount").value(300.00))
                .andExpect(jsonPath("$.data.remainingAmount").value(200.00))
                .andExpect(jsonPath("$.data.usageStatus").value("PARTIAL"));

        // 8. List usage logs and revert one log
        MvcResult logsResult = mockMvc.perform(get("/api/invoices/{id}/usage-logs", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode logsNode = objectMapper.readTree(logsResult.getResponse().getContentAsString()).path("data");
        assertThat(logsNode.size()).isEqualTo(2);
        long latestLogId = logsNode.get(0).path("id").asLong();

        mockMvc.perform(delete("/api/invoices/{id}/usage-logs/{logId}", invoiceId, latestLogId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usedAmount").value(180.50))
                .andExpect(jsonPath("$.data.remainingAmount").value(319.50));

        // 9. Quick mark all used
        mockMvc.perform(patch("/api/invoices/{id}/usage", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "markAllUsed": true
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usageStatus").value("USED"))
                .andExpect(jsonPath("$.data.remainingAmount").value(0.00));

        // 10. Upload optional invoice image, fetch it, and verify list shows hasImage=true
        byte[] samplePng = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
        MockMultipartFile imageFile = new MockMultipartFile("file", "receipt.png", "image/png", samplePng);
        mockMvc.perform(multipart("/api/invoices/{id}/image", invoiceId)
                        .file(imageFile)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hasImage").value(true));

        mockMvc.perform(get("/api/invoices/{id}/image", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(samplePng));

        mockMvc.perform(get("/api/invoices")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].hasImage").value(true));

        // 11. User B cannot access User A's invoice or image
        MvcResult regB = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "bob",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String tokenB = objectMapper.readTree(regB.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(get("/api/invoices/{id}/image", invoiceId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/invoices/{id}", invoiceId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // 12. User A deletes image and then invoice
        mockMvc.perform(delete("/api/invoices/{id}/image", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/invoices/{id}/image", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/invoices/{id}", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk());
    }
}
