package com.quicklog;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void clean() throws Exception {
        mockMvc.perform(post("/api/expenses/clear")).andExpect(status().isNoContent());
    }

    @Test
    void healthAndCors() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));

        mockMvc.perform(get("/api/expenses").header("Origin", "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(result -> {
                    String allowOrigin = result.getResponse().getHeader("Access-Control-Allow-Origin");
                    org.assertj.core.api.Assertions.assertThat(allowOrigin).isEqualTo("http://localhost:5173");
                });
    }

    @Test
    void expenseLifecycleAndDuplicateGuard() throws Exception {
        String body = """
                {
                  "amount": 18.50,
                  "source": "TNG eWallet",
                  "category": "Food & Drink",
                  "rawText": "TNG eWallet: You paid RM 18.50"
                }
                """;

        MvcResult created = mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.amount").value(18.50))
                .andExpect(jsonPath("$.source").value("TNG eWallet"))
                .andExpect(jsonPath("$.category").value("Food & Drink"))
                .andExpect(jsonPath("$.currency").value("MYR"))
                .andReturn();

        JsonNode expense = objectMapper.readTree(created.getResponse().getContentAsString());
        String id = expense.get("id").asText();

        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/expenses/duplicate").param("amount", "18.50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.duplicate").value(true))
                .andExpect(jsonPath("$.match.id").value(id));

        mockMvc.perform(get("/api/expenses/duplicate").param("amount", "99.00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.duplicate").value(false));

        mockMvc.perform(post("/api/expenses/delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + id + "\"}"))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/expenses/delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + UUID.randomUUID() + "\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Expense not found"));

        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void expenseValidation() throws Exception {
        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 0, \"source\": \"\", \"category\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void incomeCrud() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/incomes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Allowance\",\"amount\":1500,\"source\":\"Maybank MAE\",\"occurredOn\":\"2026-12-01\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Allowance"))
                .andExpect(jsonPath("$.occurredOn").value("2026-12-01"))
                .andReturn();

        String id = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(get("/api/incomes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].amount").value(1500));

        mockMvc.perform(post("/api/incomes/delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + id + "\"}"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/incomes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void subscriptionCrudAndToggle() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/subscriptions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"iCloud+ 200GB\",\"amount\":12.90}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();

        String id = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(post("/api/subscriptions/toggle")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + id + "\",\"active\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(get("/api/subscriptions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].active").value(false));

        mockMvc.perform(post("/api/subscriptions/delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + id + "\"}"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/subscriptions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void pendingCrud() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/pending")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":0,\"source\":\"CIMB OCTO\",\"rawText\":\"Foreign spend\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.amount").value(0))
                .andReturn();

        String id = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(get("/api/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].source").value("CIMB OCTO"));

        mockMvc.perform(post("/api/pending/delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"" + id + "\"}"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
