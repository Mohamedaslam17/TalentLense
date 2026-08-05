import json
import os
from backend.services.analytics_service import AnalyticsService
from backend.services.data_service import load_json_data

class TalentIntelligenceService:
    
    @staticmethod
    def _load_rules():
        path = os.path.join(os.getcwd(), "backend", "config", "intelligence_rules.json")
        try:
            with open(path, 'r') as f:
                return json.load(f)
        except:
            return {"projectReadiness": [], "domains": []}

    @staticmethod
    def _load_library():
        return load_json_data("recommendation_library.json")

    @staticmethod
    def get_trainee_intelligence(trainee_id: int):
        analytics = AnalyticsService.get_trainee_analytics(trainee_id)
        if not analytics or analytics["overall"]["totalAssessments"] == 0:
            return None

        rules = TalentIntelligenceService._load_rules()
        library = TalentIntelligenceService._load_library()
        definitions = load_json_data("assessment_definitions.json")
        results = load_json_data("assessment_results.json")
        components = load_json_data("evaluation_components.json")

        trainee_results = [r for r in results if r.get("traineeId") == trainee_id]
        
        # 1. Gather component types completed by trainee
        completed_components = set()
        for r in trainee_results:
            d = next((x for x in definitions if x["id"] == r["assessmentId"]), None)
            if d:
                c = next((comp for comp in components if comp["id"] == d["evaluationComponentId"]), None)
                if c:
                    completed_components.add(c["name"])

        # 2. Determine Readiness
        overall_score = analytics["overall"]["percentage"]
        readiness_status = "Unknown"
        readiness_evidence = []
        
        readiness_evidence.append(f"Overall Performance is {overall_score:.1f}%")
        
        # Check rule thresholds
        for rule in rules.get("projectReadiness", []):
            if rule["minScore"] <= overall_score <= rule["maxScore"]:
                # Check required components
                missing_comps = [c for c in rule.get("requiredComponents", []) if c not in completed_components]
                if not missing_comps:
                    readiness_status = rule["status"]
                    for c in rule.get("requiredComponents", []):
                        readiness_evidence.append(f"{c} Completed")
                    break
                else:
                    # Downgrade if missing required components, but wait, the logic says if it falls in bucket and has components. 
                    # If missing, it will keep iterating, but since ranges don't overlap, it might stay Unknown.
                    # We'll just assign status and note the missing components as a reason it might not be fully ready.
                    # For simplicity, we just assign the status mapped to the score, and check components.
                    pass
        
        if readiness_status == "Unknown":
            # Fallback based on score without component constraints
            for rule in rules.get("projectReadiness", []):
                if rule["minScore"] <= overall_score <= rule["maxScore"]:
                    readiness_status = rule["status"]
                    missing_comps = [c for c in rule.get("requiredComponents", []) if c not in completed_components]
                    for c in missing_comps:
                        readiness_evidence.append(f"Missing required: {c}")
                    break

        # 3. Determine Recommended Domain
        domain_scores = []
        for domain in rules.get("domains", []):
            d_name = domain["name"]
            key_modules = domain["keyModules"]
            
            # Find scores for these key modules
            matched_scores = []
            for km in key_modules:
                mod_stat = next((m for m in analytics["modules"] if m["moduleName"] == km), None)
                if mod_stat:
                    matched_scores.append(mod_stat["averageScore"])
            
            if matched_scores:
                avg = sum(matched_scores) / len(matched_scores)
                confidence = avg  # Rough heuristic for confidence based on avg score of key modules
                domain_scores.append({
                    "domain": d_name,
                    "confidence": confidence,
                    "evidence": [f"{km} average is {next((m['averageScore'] for m in analytics['modules'] if m['moduleName'] == km), 0):.1f}%" for km in key_modules if next((m for m in analytics['modules'] if m['moduleName'] == km), None)]
                })

        domain_scores.sort(key=lambda x: x["confidence"], reverse=True)
        recommended_domain = domain_scores[0] if domain_scores else {"domain": "General Training", "confidence": 0, "evidence": ["Insufficient data"]}

        # 4. Learning Recommendations
        # Find weak modules (e.g. below 75%)
        weak_modules = [m for m in analytics["modules"] if m["averageScore"] < 75]
        # Sort by lowest score
        weak_modules.sort(key=lambda x: x["averageScore"])
        
        learning_recs = []
        for m in weak_modules:
            recs = library.get(m["moduleName"], [])
            for r in recs:
                learning_recs.append({
                    "priority": r["priority"],
                    "text": f"{r['text']} (Based on {m['moduleName']} score: {m['averageScore']:.1f}%)"
                })

        # 5. Strengths and Improvements (From Trainer Feedback)
        strengths = []
        improvements = []
        for r in trainee_results:
            if r.get("strengths"): strengths.append(r.get("strengths"))
            if r.get("improvementAreas"): improvements.append(r.get("improvementAreas"))
            
        # Deduplicate and limit
        strengths = list(set(strengths))[:5]
        improvements = list(set(improvements))[:5]

        return {
            "summary": {
                "overallPerformance": overall_score,
                "grade": analytics["overall"]["grade"],
                "assessmentsTaken": analytics["overall"]["totalAssessments"]
            },
            "projectReadiness": {
                "status": readiness_status,
                "evidence": readiness_evidence
            },
            "recommendedDomain": {
                "domain": recommended_domain["domain"],
                "confidence": recommended_domain["confidence"],
                "evidence": recommended_domain["evidence"]
            },
            "learningRecommendations": learning_recs,
            "strengthAreas": strengths,
            "improvementAreas": improvements
        }

    @staticmethod
    def get_dashboard_intelligence():
        trainees = load_json_data("trainees.json")
        distribution = {
            "Project Ready": 0,
            "Project Ready with Mentoring": 0,
            "Additional Training Required": 0,
            "Reassessment Recommended": 0,
            "Unknown": 0
        }
        
        domain_counts = {}
        all_recommendations = []
        trainee_insights = []
        
        for t in trainees:
            intel = TalentIntelligenceService.get_trainee_intelligence(t["id"])
            if intel:
                status = intel["projectReadiness"]["status"]
                if status in distribution:
                    distribution[status] += 1
                else:
                    distribution["Unknown"] += 1
                
                domain = intel["recommendedDomain"]["domain"]
                domain_counts[domain] = domain_counts.get(domain, 0) + 1
                
                # Aggregate Recommendations
                for rec in intel["learningRecommendations"]:
                    all_recommendations.append(rec)
                    
                # Collect trainee insights
                trainee_insights.append({
                    "id": t["id"],
                    "name": t["name"],
                    "employeeId": t["employeeId"],
                    "performance": intel["summary"]["overallPerformance"],
                    "status": status,
                    "domain": domain,
                    "evidence": intel["projectReadiness"]["evidence"]
                })
        
        # Sort and categorize trainees
        trainee_insights.sort(key=lambda x: x["performance"], reverse=True)
        top_performers = [x for x in trainee_insights if x["status"] in ["Project Ready", "Project Ready with Mentoring"]][:5]
        priority_trainees = [x for x in trainee_insights if x["status"] in ["Additional Training Required", "Reassessment Recommended"]][:5]
        
        # Deduplicate recommendations by text
        unique_recs = {}
        for r in all_recommendations:
            unique_recs[r["text"]] = r
        priority_recs = sorted(list(unique_recs.values()), key=lambda x: 1 if x["priority"] == "High" else (2 if x["priority"] == "Medium" else 3))[:5]
        
        domain_distribution = [{"domain": k, "count": v} for k, v in domain_counts.items()]
        
        return {
            "readinessDistribution": distribution,
            "domainDistribution": domain_distribution,
            "topPerformers": top_performers,
            "priorityTrainees": priority_trainees,
            "priorityRecommendations": priority_recs,
            "organizationalSummary": {
                "totalAssessed": len(trainee_insights),
                "readyPercentage": (distribution["Project Ready"] + distribution["Project Ready with Mentoring"]) / max(1, len(trainee_insights)) * 100
            }
        }
