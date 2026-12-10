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
    void fullInvoiceQuantityLifecycle() throws Exception {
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

        // 3. Create an invoice record: Product A, 100 units in
        MvcResult createResult = mockMvc.perform(post("/api/invoices")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "invoiceNo": "INV-20261202-001",
                                  "productName": "产品A",
                                  "specification": "500ml/箱",
                                  "unit": "平米",
                                  "totalQuantity": 100,
                                  "remark": "首批进货"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usageStatus").value("UNUSED"))
                .andExpect(jsonPath("$.data.unit").value("平米"))
                .andExpect(jsonPath("$.data.remainingQuantity").value(100))
                .andReturn();
        long invoiceId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 4. Outbound 80 units -> remaining 20, status PARTIAL
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "quantity": 80,
                                  "remark": "发给客户B"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usedQuantity").value(80))
                .andExpect(jsonPath("$.data.remainingQuantity").value(20))
                .andExpect(jsonPath("$.data.usageStatus").value("PARTIAL"));

        // 5. Over-usage (30 > 20) should be rejected
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "quantity": 30
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        // 6. Shrinking total quantity below used quantity (50 < 80) should be rejected
        mockMvc.perform(put("/api/invoices/{id}", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "invoiceNo": "INV-20261202-001",
                                  "productName": "产品A",
                                  "specification": "500ml/箱",
                                  "totalQuantity": 50
                                }
                                """))
                .andExpect(status().isBadRequest());

        // 7. Outbound 10 more (total used = 90, remaining = 10)
        mockMvc.perform(post("/api/invoices/{id}/use", invoiceId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "quantity": 10,
                                  "remark": "补发"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.usedQuantity").value(90))
                .andExpect(jsonPath("$.data.remainingQuantity").value(10));

        // 8. List outbound logs and revert latest log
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
                .andExpect(jsonPath("$.data.usedQuantity").value(80))
                .andExpect(jsonPath("$.data.remainingQuantity").value(20));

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
                .andExpect(jsonPath("$.data.remainingQuantity").value(0));

        // 10. Upload optional invoice image and fetch it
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

        // 11. User B cannot access User A's record or image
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

        // 12. User A updates profile and changes password
        mockMvc.perform(put("/api/auth/profile")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "Alice 新昵称",
                                  "phone": "13800138000",
                                  "email": "alice@example.com",
                                  "bio": "个人台账管理员"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.nickname").value("Alice 新昵称"))
                .andExpect(jsonPath("$.data.phone").value("13800138000"))
                .andExpect(jsonPath("$.data.email").value("alice@example.com"));

        mockMvc.perform(put("/api/auth/password")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "password123",
                                  "newPassword": "newpassword456"
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "alice",
                                  "password": "newpassword456"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.nickname").value("Alice 新昵称"));

        // 13. User A saves and loads pixel RPG cloud save
        mockMvc.perform(put("/api/game/save")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "gameCode": "pixel-rpg",
                                  "saveData": "{\\"mapId\\":\\"village\\",\\"level\\":2}"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.gameCode").value("pixel-rpg"));

        mockMvc.perform(get("/api/game/save")
                        .param("gameCode", "pixel-rpg")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.saveData").value("{\"mapId\":\"village\",\"level\":2}"));

        // 14. User A deletes invoice
        mockMvc.perform(delete("/api/invoices/{id}", invoiceId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk());
    }
}
