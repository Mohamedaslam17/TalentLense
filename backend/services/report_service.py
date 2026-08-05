from backend.services.analytics_service import AnalyticsService
from backend.services.talent_intelligence_service import TalentIntelligenceService
from backend.services.data_service import load_json_data

class ReportService:
    @staticmethod
    def get_trainee_report(trainee_id: int):
        trainee = load_json_data("trainees.json")
        t_data = next((t for t in trainee if t["id"] == trainee_id), None)
        if not t_data: return None
        
        analytics = AnalyticsService.get_trainee_analytics(trainee_id)
        intel = TalentIntelligenceService.get_trainee_intelligence(trainee_id)
        
        return {
            "entity": t_data,
            "analytics": analytics,
            "intelligence": intel
        }

    @staticmethod
    def get_trainer_report(trainer_id: int):
        trainers = load_json_data("trainers.json")
        t_data = next((t for t in trainers if t["id"] == trainer_id), None)
        if not t_data: return None
        
        analytics = AnalyticsService.get_trainer_analytics(trainer_id)
        
        # Module coverage = total completed / total assessments for trainer
        coverage = analytics["overview"]["completionPercentage"]
        
        return {
            "entity": t_data,
            "analytics": analytics,
            "moduleCoverage": coverage
        }

    @staticmethod
    def get_batch_report(batch_id: int):
        batches = load_json_data("batches.json")
        b_data = next((b for b in batches if b["id"] == batch_id), None)
        if not b_data: return None
        
        trainees = load_json_data("trainees.json")
        batch_trainees = [t for t in trainees if t["assignedBatch"] == batch_id]
        
        scores = []
        top_trainee = None
        top_score = -1
        
        for t in batch_trainees:
            a = AnalyticsService.get_trainee_analytics(t["id"])
            s = a["overall"]["percentage"]
            scores.append(s)
            if s > top_score:
                top_score = s
                top_trainee = t["name"]
                
        avg = sum(scores)/len(scores) if scores else 0
        
        # Best/Worst module logic needs global or batch scoped assessment results.
        # For simplicity, we just pull global modules and assume standard.
        # But wait, we can just aggregate from trainees.
        mod_scores = {}
        for t in batch_trainees:
            a = AnalyticsService.get_trainee_analytics(t["id"])
            for m in a["modules"]:
                if m["moduleName"] not in mod_scores: mod_scores[m["moduleName"]] = []
                mod_scores[m["moduleName"]].append(m["averageScore"])
                
        best_module = "N/A"
        worst_module = "N/A"
        if mod_scores:
            avg_mods = {k: sum(v)/len(v) for k,v in mod_scores.items()}
            best_module = max(avg_mods, key=avg_mods.get)
            worst_module = min(avg_mods, key=avg_mods.get)

        return {
            "entity": b_data,
            "totalTrainees": len(batch_trainees),
            "averagePerformance": avg,
            "topTrainee": top_trainee,
            "mostImprovedTrainee": "N/A (Requires Historical Timeline)",
            "bestModule": best_module,
            "worstModule": worst_module
        }

    @staticmethod
    def get_bootcamp_report(bootcamp_id: int):
        bootcamps = load_json_data("bootcamps.json")
        bc_data = next((b for b in bootcamps if b["id"] == bootcamp_id), None)
        if not bc_data: return None
        
        batches = load_json_data("batches.json")
        bc_batches = [b for b in batches if b["bootcampId"] == bootcamp_id]
        
        trainees = load_json_data("trainees.json")
        bc_trainees = [t for t in trainees if t["assignedBootcamp"] == bootcamp_id]
        
        scores = []
        for t in bc_trainees:
            a = AnalyticsService.get_trainee_analytics(t["id"])
            scores.append(a["overall"]["percentage"])
            
        avg = sum(scores)/len(scores) if scores else 0
        
        return {
            "entity": bc_data,
            "totalBatches": len(bc_batches),
            "totalTrainees": len(bc_trainees),
            "averagePerformance": avg
        }

    @staticmethod
    def get_executive_report():
        analytics = AnalyticsService.get_global_analytics()
        intel = TalentIntelligenceService.get_dashboard_intelligence()
        
        bootcamps = len(load_json_data("bootcamps.json"))
        batches = len(load_json_data("batches.json"))
        trainers = len(load_json_data("trainers.json"))
        trainees = len(load_json_data("trainees.json"))
        
        # Overall Organizational Health
        health_score = analytics["performance"]["averageScore"]
        health_status = "Healthy" if health_score >= 75 else ("At Risk" if health_score >= 60 else "Critical")
        
        return {
            "totals": {
                "bootcamps": bootcamps,
                "batches": batches,
                "trainers": trainers,
                "trainees": trainees
            },
            "health": {
                "score": health_score,
                "status": health_status
            },
            "analytics": analytics,
            "intelligence": intel
        }
    
    @staticmethod
    def get_dashboard():
        # Simple meta data for the Report Hub dropdowns
        return {
            "trainees": load_json_data("trainees.json"),
            "trainers": load_json_data("trainers.json"),
            "batches": load_json_data("batches.json"),
            "bootcamps": load_json_data("bootcamps.json")
        }
