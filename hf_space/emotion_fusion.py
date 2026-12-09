
COMMON_EMOTIONS = [
    "happy", "sad", "angry", "fear",
    "surprise", "disgust", "neutral"
]

TEXT_EMOTION_MAP = {
    "joy": "happy",
    "love": "happy",
    "sadness": "sad",
    "anger": "angry",
    "fear": "fear",
    "surprise": "surprise"
}

VOICE_EMOTION_MAP = {
    "hap": "happy",
    "sad": "sad",
    "ang": "angry",
    "neu": "neutral"
}

FACE_EMOTION_MAP = {
    emotion: emotion for emotion in COMMON_EMOTIONS
}


def weighted_emotion_fusion(
    text_result=None,
    voice_result=None,
    face_result=None,
    weights=None
):
    if weights is None:
        weights = {
            "text": 1.0,
            "voice": 1.0,
            "face": 1.0
        }

    inputs = {
        "text": (text_result, TEXT_EMOTION_MAP),
        "voice": (voice_result, VOICE_EMOTION_MAP),
        "face": (face_result, FACE_EMOTION_MAP)
    }

    scores = {
        emotion: 0.0 for emotion in COMMON_EMOTIONS
    }

    used_sources = []

    for source, (result, mapping) in inputs.items():
        if result is None:
            continue

        raw_emotion = result.get(
            "raw_label", result["emotion"]
        )

        emotion = mapping.get(
            raw_emotion, result["emotion"]
        )

        if emotion not in COMMON_EMOTIONS:
            continue

        confidence = float(result["confidence"])
        weight = float(weights.get(source, 1.0))

        if not 0 <= confidence <= 1:
            raise ValueError("Confidence must be between 0 and 1.")

        if weight < 0:
            raise ValueError("Weights cannot be negative.")

        if weight == 0:
            continue

        scores[emotion] += confidence * weight

        used_sources.append({
            "source": source,
            "emotion": emotion,
            "confidence": confidence,
            "weight": weight
        })

    if not used_sources:
        return {
            "emotion": "neutral",
            "confidence": 0.0,
            "emotion_scores": {
                emotion: 0.0 for emotion in COMMON_EMOTIONS
            },
            "used_modalities": [],
            "source": "default"
        }

    total_score = sum(scores.values())

    final_emotion = max(scores, key=scores.get)

    final_confidence = (
        scores[final_emotion] / total_score
        if total_score > 0 else 0.0
    )

    return {
        "emotion": final_emotion,
        "confidence": round(final_confidence, 4),
        "emotion_scores": {
            emotion: round(
                score / total_score, 4
            ) if total_score > 0 else 0.0
            for emotion, score in scores.items()
        },
        "used_modalities": used_sources,
        "source": "weighted_multimodal"
    }


def get_emotion_decision(fusion_result):
    scores = fusion_result["emotion_scores"]

    ranked = sorted(
        scores.items(),
        key=lambda item: item[1],
        reverse=True
    )

    final_emotion, top_score = ranked[0]

    supporting_modalities = sum(
        1 for item in fusion_result["used_modalities"]
        if item["emotion"] == final_emotion
    )

    total_modalities = len(
        fusion_result["used_modalities"]
    )

    if supporting_modalities == total_modalities:
        status = "full_agreement"
        decision = "generate"
        message = "All available modalities agree."

    elif supporting_modalities > total_modalities / 2:
        status = "majority_agreement"
        decision = "generate_with_caution"
        message = "A majority agrees, but some modalities disagree."

    else:
        status = "high_disagreement"
        decision = "confirmation_required"
        message = "The modalities show significant disagreement."

    return {
        "final_emotion": final_emotion,
        "top_score": round(top_score, 4),
        "supporting_modalities": supporting_modalities,
        "total_modalities": total_modalities,
        "status": status,
        "decision": decision,
        "message": message
    }
