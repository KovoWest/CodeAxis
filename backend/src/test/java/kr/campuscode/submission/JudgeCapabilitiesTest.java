package kr.campuscode.submission;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JudgeCapabilitiesTest {
    @Test void simulationNeverContactsExternalServer(){
        var client=mock(Judge0Client.class);
        var capabilities=new JudgeCapabilities(client,"simulation","Python","1001");
        assertEquals("simulation",capabilities.current().mode());
        assertFalse(capabilities.current().ready());
        capabilities.requireAvailable(1001,"Python");
        verifyNoInteractions(client);
    }
    @Test void enforcesRolloutAndCachesReadiness() throws Exception {
        var client=mock(Judge0Client.class);when(client.configured()).thenReturn(true);when(client.supports("Python")).thenReturn(true);when(client.ready(List.of("Python"))).thenReturn(true);
        var capabilities=new JudgeCapabilities(client,"judge0","Python","1001");
        capabilities.requireAvailable(1001,"Python");assertTrue(capabilities.current().ready());
        assertEquals(400,assertThrows(ResponseStatusException.class,()->capabilities.requireAvailable(1002,"Python")).getStatusCode().value());
        assertEquals(400,assertThrows(ResponseStatusException.class,()->capabilities.requireAvailable(1001,"Java")).getStatusCode().value());
        verify(client,times(1)).ready(List.of("Python"));
    }
    @Test void unreadyServerIsNotSimulated() throws Exception {
        var client=mock(Judge0Client.class);when(client.configured()).thenReturn(true);when(client.supports("Python")).thenReturn(true);when(client.ready(any())).thenThrow(new IllegalStateException("offline"));
        var capabilities=new JudgeCapabilities(client,"judge0","Python","1001");
        assertEquals(503,assertThrows(ResponseStatusException.class,()->capabilities.requireAvailable(1001,"Python")).getStatusCode().value());
        assertFalse(capabilities.simulated());
    }
}
