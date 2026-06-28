import com.siglu.dto.ApiResponse;
import com.siglu.entity.Rol;
import com.siglu.repository.RolRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RolController {

    private final RolRepository rolRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Rol>>> getAll() {
        List<Rol> roles = rolRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }
}
