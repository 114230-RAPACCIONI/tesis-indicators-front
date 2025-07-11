# 📊 Especificación Backend - KPIs Dinámicos para Dashboard

## 1. Endpoint REST

**Ruta:**
```
GET /api/dashboard/kpis?areaId={areaId}&period={period}
```

**Descripción:**
Devuelve la lista de KPIs dinámicos para el dashboard, filtrados por área y periodo. El resultado depende de los permisos del usuario autenticado.

**Parámetros:**
- `areaId` (opcional): ID del área a consultar. Si no se envía, devuelve KPIs globales o de todas las áreas del usuario.
- `period` (opcional): Periodo en formato `YYYY-MM` o `YYYY-QX`. Por defecto, el mes actual.

**Respuesta ejemplo:**
```json
[
  {
    "id": 1,
    "name": "Partos atendidos",
    "value": 120,
    "unit": "",
    "goal": 100,
    "trend": 5.2,
    "icon": "bi-baby",
    "color": "#0d6efd",
    "areaId": 1,
    "areaName": "Maternidad",
    "period": "2024-06"
  },
  {
    "id": 2,
    "name": "Cesáreas (%)",
    "value": 28.5,
    "unit": "%",
    "goal": 25,
    "trend": -1.3,
    "icon": "bi-heart-pulse",
    "color": "#6610f2",
    "areaId": 1,
    "areaName": "Maternidad",
    "period": "2024-06"
  }
]
```

---

## 2. Modelo y DTO

### **Entidad principal (ejemplo C#):**
```csharp
public class KpiIndicator
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Unit { get; set; }
    public double Goal { get; set; }
    public string Icon { get; set; }
    public string Color { get; set; }
    public int AreaId { get; set; }
    public Area Area { get; set; }
}
```

### **DTO para el dashboard:**
```csharp
public class KpiDashboardDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public double Value { get; set; }
    public string Unit { get; set; }
    public double Goal { get; set; }
    public double Trend { get; set; } // % variación respecto al periodo anterior
    public string Icon { get; set; }
    public string Color { get; set; }
    public int AreaId { get; set; }
    public string AreaName { get; set; }
    public string Period { get; set; }
}
```

---

## 3. Controller (ejemplo C# ASP.NET Core)
```csharp
[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly IKpiDashboardService _kpiDashboardService;
    public DashboardController(IKpiDashboardService kpiDashboardService)
    {
        _kpiDashboardService = kpiDashboardService;
    }

    [HttpGet("kpis")]
    public async Task<IActionResult> GetKpis([FromQuery] int? areaId, [FromQuery] string period = null)
    {
        var userId = /* obtener del token JWT */;
        var kpis = await _kpiDashboardService.GetKpisForDashboardAsync(userId, areaId, period);
        return Ok(kpis);
    }
}
```

---

## 4. Service
```csharp
public interface IKpiDashboardService
{
    Task<List<KpiDashboardDto>> GetKpisForDashboardAsync(int userId, int? areaId, string period);
}

public class KpiDashboardService : IKpiDashboardService
{
    private readonly IKpiRepository _kpiRepository;
    private readonly IUserRepository _userRepository;
    public KpiDashboardService(IKpiRepository kpiRepository, IUserRepository userRepository)
    {
        _kpiRepository = kpiRepository;
        _userRepository = userRepository;
    }

    public async Task<List<KpiDashboardDto>> GetKpisForDashboardAsync(int userId, int? areaId, string period)
    {
        // 1. Obtener áreas permitidas para el usuario
        var userAreas = await _userRepository.GetAreaIdsForUser(userId);
        var targetAreaIds = areaId.HasValue ? new List<int> { areaId.Value } : userAreas;

        // 2. Obtener KPIs de esas áreas
        var kpis = await _kpiRepository.GetKpisByAreasAndPeriod(targetAreaIds, period);

        // 3. Calcular tendencia y armar DTO
        var result = new List<KpiDashboardDto>();
        foreach (var kpi in kpis)
        {
            var previousValue = await _kpiRepository.GetKpiValueForPeriod(kpi.Id, kpi.AreaId, GetPreviousPeriod(period));
            var trend = previousValue > 0 ? ((kpi.Value - previousValue) / previousValue) * 100 : 0;
            result.Add(new KpiDashboardDto
            {
                Id = kpi.Id,
                Name = kpi.Name,
                Value = kpi.Value,
                Unit = kpi.Unit,
                Goal = kpi.Goal,
                Trend = trend,
                Icon = kpi.Icon,
                Color = kpi.Color,
                AreaId = kpi.AreaId,
                AreaName = kpi.Area.Name,
                Period = period
            });
        }
        return result;
    }

    private string GetPreviousPeriod(string period)
    {
        // Lógica para calcular el periodo anterior (mes anterior, trimestre anterior, etc.)
        // Ejemplo: "2024-06" => "2024-05"
        return "...";
    }
}
```

---

## 5. Repository
```csharp
public interface IKpiRepository
{
    Task<List<KpiValueResult>> GetKpisByAreasAndPeriod(List<int> areaIds, string period);
    Task<double> GetKpiValueForPeriod(int kpiId, int areaId, string period);
}

public class KpiValueResult
{
    public int Id { get; set; }
    public string Name { get; set; }
    public double Value { get; set; }
    public string Unit { get; set; }
    public double Goal { get; set; }
    public string Icon { get; set; }
    public string Color { get; set; }
    public int AreaId { get; set; }
    public Area Area { get; set; }
}
```

---

## 6. Recomendaciones
- **Seguridad:** Filtrar siempre por áreas permitidas según el usuario autenticado.
- **Performance:** Cachear resultados si es posible, especialmente para admins.
- **Extensibilidad:** Permitir agregar nuevos KPIs fácilmente (icono, color, meta, etc.).
- **Histórico:** Considerar endpoint adicional para obtener histórico de un KPI.
- **Pruebas:** Probar con usuarios de un área, multi-área y admin.

---

## 7. Resumen
- Implementa el endpoint `/api/dashboard/kpis` siguiendo el modelo y DTO propuestos.
- El frontend espera la estructura de respuesta y los campos indicados.
- Puedes adaptar los nombres y lógica a tu stack (Node, Java, etc.).

---

¿Dudas? ¿Necesitas ejemplo en otro lenguaje? ¡Avísame! 