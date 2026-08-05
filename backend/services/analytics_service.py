from backend.services.data_service import load_json_data

class AnalyticsService:
    @staticmethod
    def get_global_analytics():
        definitions = load_json_data("assessment_definitions.json")
        results = load_json_data("assessment_results.json")
        modules = load_json_data("module_curriculum.json")

        total_assessments = len(definitions)
        completed_assessments = len([d for d in definitions if d.get("status") == "Completed"])
        
        module_stats = {}
        for d in definitions:
            m_id = d["moduleId"]
            if m_id not in module_stats:
                module_stats[m_id] = {"count": 0, "completed": 0, "scores": []}
            
            module_stats[m_id]["count"] += 1
            if d.get("status") == "Completed":
                module_stats[m_id]["completed"] += 1
                
            # Aggregate scores for this definition
            def_results = [r for r in results if r["assessmentId"] == d["id"]]
            for r in def_results:
                module_stats[m_id]["scores"].append(r.get("percentage", 0))

        # Calculate module averages
        module_averages = []
        for m in modules:
            m_id = m["id"]
            stats = module_stats.get(m_id, {"count": 0, "completed": 0, "scores": []})
            avg = sum(stats["scores"]) / len(stats["scores"]) if stats["scores"] else 0
            module_averages.append({
                "moduleId": m_id,
                "moduleName": m["name"],
                "averageScore": avg,
                "assessmentsCount": stats["count"]
            })

        # Sort to find most challenging and top performing
        valid_modules = [m for m in module_averages if m["assessmentsCount"] > 0]
        valid_modules.sort(key=lambda x: x["averageScore"])
        
        most_challenging = valid_modules[0] if valid_modules else None
        top_performing = valid_modules[-1] if valid_modules else None

        avg_performance = sum([m["averageScore"] for m in valid_modules]) / len(valid_modules) if valid_modules else 0

        return {
            "bootcampSummary": {
                "activeBootcamps": len(load_json_data("bootcamps.json")),
                "totalBatches": len(load_json_data("batches.json")),
                "totalTrainees": len(load_json_data("trainees.json"))
            },
            "assessmentCompletion": {
                "total": total_assessments,
                "completed": completed_assessments,
                "percentage": (completed_assessments / total_assessments * 100) if total_assessments else 0
            },
            "performance": {
                "averageScore": avg_performance,
                "mostChallengingModule": most_challenging,
                "topPerformingModule": top_performing,
                "moduleAverages": module_averages
            }
        }

    @staticmethod
    def get_trainer_analytics(trainer_id: int):
        definitions = load_json_data("assessment_definitions.json")
        results = load_json_data("assessment_results.json")
        modules = load_json_data("module_curriculum.json")
        components = load_json_data("evaluation_components.json")

        trainer_defs = [d for d in definitions if d.get("trainerId") == trainer_id]
        
        total = len(trainer_defs)
        completed = len([d for d in trainer_defs if d.get("status") == "Completed"])
        pending = total - completed
        
        scores = []
        for d in trainer_defs:
            d_results = [r for r in results if r["assessmentId"] == d["id"]]
            scores.extend([r.get("percentage", 0) for r in d_results])
            
        avg_score = sum(scores) / len(scores) if scores else 0

        # Assessment Completion Timeline (group by module and component)
        timeline = []
        for d in trainer_defs:
            mod = next((m for m in modules if m["id"] == d["moduleId"]), None)
            comp = next((c for c in components if c["id"] == d["evaluationComponentId"]), None)
            timeline.append({
                "assessmentId": d["id"],
                "moduleName": mod["name"] if mod else "Unknown",
                "componentName": comp["name"] if comp else "Unknown",
                "date": d.get("assessmentDate", "N/A"),
                "status": d.get("status", "Scheduled")
            })

        return {
            "overview": {
                "assessmentsConducted": total,
                "completed": completed,
                "pending": pending,
                "completionPercentage": (completed / total * 100) if total else 0,
                "averageTraineePerformance": avg_score
            },
            "timeline": sorted(timeline, key=lambda x: x["date"], reverse=True)
        }

    @staticmethod
    def get_trainee_analytics(trainee_id: int):
        results = load_json_data("assessment_results.json")
        definitions = load_json_data("assessment_definitions.json")
        modules = load_json_data("module_curriculum.json")

        trainee_results = [r for r in results if r.get("traineeId") == trainee_id]
        
        if not trainee_results:
            return {
                "overall": {"percentage": 0, "grade": "N/A", "totalAssessments": 0},
                "modules": [],
                "recent": [],
                "timeline": [],
                "highestModule": None,
                "lowestModule": None
            }

        scores = [r.get("percentage", 0) for r in trainee_results]
        overall_pct = sum(scores) / len(scores)
        
        # Calculate grade
        grade = "D"
        if overall_pct >= 90: grade = "A"
        elif overall_pct >= 80: grade = "B"
        elif overall_pct >= 70: grade = "C"

        # Group by module
        mod_scores = {}
        for r in trainee_results:
            d = next((x for x in definitions if x["id"] == r["assessmentId"]), None)
            if not d: continue
            m_id = d["moduleId"]
            if m_id not in mod_scores:
                mod_scores[m_id] = []
            mod_scores[m_id].append(r.get("percentage", 0))

        module_stats = []
        for m_id, scores_list in mod_scores.items():
            mod = next((m for m in modules if m["id"] == m_id), None)
            avg = sum(scores_list) / len(scores_list)
            module_stats.append({
                "moduleId": m_id,
                "moduleName": mod["name"] if mod else "Unknown",
                "averageScore": avg,
                "assessmentsTaken": len(scores_list)
            })

        module_stats.sort(key=lambda x: x["averageScore"])
        lowest = module_stats[0] if module_stats else None
        highest = module_stats[-1] if module_stats else None

        # Format recent assessments for learning timeline
        # Need to join with definition to get date
        recent = []
        for r in trainee_results:
            d = next((x for x in definitions if x["id"] == r["assessmentId"]), None)
            if d:
                mod = next((m for m in modules if m["id"] == d["moduleId"]), None)
                recent.append({
                    "date": d.get("assessmentDate", "N/A"),
                    "score": r.get("percentage", 0),
                    "moduleName": mod["name"] if mod else "Unknown"
                })
        recent.sort(key=lambda x: x["date"], reverse=True)

        return {
            "overall": {
                "percentage": overall_pct,
                "grade": grade,
                "totalAssessments": len(trainee_results)
            },
            "highestModule": highest,
            "lowestModule": lowest,
            "modules": module_stats,
            "recent": recent[:5],
            "timeline": recent # Return all for chart
        }

    @staticmethod
    def get_module_analytics(module_id: int):
        definitions = load_json_data("assessment_definitions.json")
        results = load_json_data("assessment_results.json")
        
        mod_defs = [d for d in definitions if d.get("moduleId") == module_id]
        
        total = len(mod_defs)
        completed = len([d for d in mod_defs if d.get("status") == "Completed"])
        pending = total - completed
        
        scores = []
        for d in mod_defs:
            d_results = [r for r in results if r["assessmentId"] == d["id"]]
            scores.extend([r.get("percentage", 0) for r in d_results])

        if not scores:
            return {
                "moduleId": module_id,
                "assessments": {"total": total, "completed": completed, "pending": pending},
                "scores": {"average": 0, "highest": 0, "lowest": 0, "passPercentage": 0, "failPercentage": 0}
            }

        passed = len([s for s in scores if s >= 70]) # Assuming 70% is pass
        failed = len(scores) - passed

        return {
            "moduleId": module_id,
            "assessments": {
                "total": total,
                "completed": completed,
                "pending": pending
            },
            "scores": {
                "average": sum(scores) / len(scores),
                "highest": max(scores),
                "lowest": min(scores),
                "passPercentage": (passed / len(scores)) * 100,
                "failPercentage": (failed / len(scores)) * 100
            }
        }
