package com.example.taskmanager;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class TaskManagerApplicationTests {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Test
	void contextLoads() {
	}

	@Test
	void shouldSeedSupportedRoles() {
	    var roleNames = jdbcTemplate.queryForList(
	        "SELECT name FROM roles ORDER BY name",
	        String.class
	    );

	    assertThat(roleNames).containsExactly("ADMIN", "USER");
	}
}
