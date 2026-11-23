/**
 * Automated Assertions Engine for Wedding Invitations
 * Agent Khối 3 - QA Automation & Test Engineer
 */

const { estimateTextWidth, simulateTextWrap } = require('./layout-geometry-engine');

/**
 * Kiểm tra xem 2 khối văn bản có phải là hiệu ứng bóng chữ (Drop Shadow / Layer nghệ thuật) hay không
 */
function isArtisticShadowOrLayer(boxA, boxB) {
  // 1. Cùng text hoặc text của bóng giống nhau
  const textA = (boxA.text || boxA.originalText || '').trim();
  const textB = (boxB.text || boxB.originalText || '').trim();

  if (textA === textB && textA.length > 0) {
    const deltaX = Math.abs(boxA.left - boxB.left);
    const deltaY = Math.abs(boxA.top - boxB.top);
    // Nếu độ lệch nhỏ (<= 6px), đây là drop shadow / offset layer hợp lệ
    if (deltaX <= 6 && deltaY <= 6) {
      return true;
    }
  }

  return false;
}

/**
 * Tính toán hình chữ nhật giao nhau giữa 2 Bounding Box (AABB Intersection)
 */
function computeIntersection(boxA, boxB) {
  const x1 = Math.max(boxA.left, boxB.left);
  const y1 = Math.max(boxA.top, boxB.top);
  const x2 = Math.min(boxA.left + boxA.width, boxB.left + boxB.width);
  const y2 = Math.min(boxA.top + boxA.height, boxB.top + boxB.height);

  if (x2 > x1 && y2 > y1) {
    const width = Math.round((x2 - x1) * 10) / 10;
    const height = Math.round((y2 - y1) * 10) / 10;
    const area = Math.round(width * height * 10) / 10;
    return {
      intersects: true,
      x: x1,
      y: y1,
      width,
      height,
      area
    };
  }

  return { intersects: false, area: 0 };
}

/**
 * Tiêu chí 1: Không có phần tử text nào bị tràn ngang (horizontal overflow) ngoài container
 */
function assertNoHorizontalOverflow(boxes, containerWidth, viewportWidth, isScaled = true) {
  const violations = [];
  const effectiveLimit = isScaled ? containerWidth : Math.min(containerWidth, viewportWidth);

  for (const box of boxes) {
    // Độ rộng thực tế của chữ sau khi render
    const textW = estimateTextWidth(box.text, box.fontSize, box.fontFamily);
    const renderedWidth = box.whiteSpace === 'nowrap' ? Math.max(box.width, textW) : box.width;
    const rightEdge = Math.round((box.left + renderedWidth) * 10) / 10;

    if (rightEdge > effectiveLimit + 2) {
      const overflowPx = Math.round((rightEdge - effectiveLimit) * 10) / 10;
      violations.push({
        assertion: 'NO_HORIZONTAL_OVERFLOW',
        nodeId: box.nodeId,
        text: box.text,
        role: box.role,
        left: box.left,
        width: box.width,
        renderedWidth,
        rightEdge,
        limit: effectiveLimit,
        overflowPx,
        severity: overflowPx > 30 ? 'CRITICAL' : 'WARNING'
      });
    }
  }

  return violations;
}

/**
 * Tiêu chí 2: Không có 2 khối text độc lập nào bị chồng chéo (intersecting bounding boxes)
 */
function assertNoIndependentTextOverlap(boxes) {
  const violations = [];
  const n = boxes.length;

  for (let i = 0; i < n; i++) {
    const boxA = boxes[i];
    if (boxA.width <= 0 || boxA.height <= 0 || !boxA.text) continue;

    for (let j = i + 1; j < n; j++) {
      const boxB = boxes[j];
      if (boxB.width <= 0 || boxB.height <= 0 || !boxB.text) continue;

      // Miễn trừ hiệu ứng bóng nghệ thuật
      if (isArtisticShadowOrLayer(boxA, boxB)) continue;

      const inter = computeIntersection(boxA, boxB);
      if (inter.intersects && inter.area > 5) {
        // Kiểm tra xem có phải 2 dòng trong cùng 1 khối hay là 2 khối độc lập
        violations.push({
          assertion: 'NO_INDEPENDENT_TEXT_OVERLAP',
          nodeA: { nodeId: boxA.nodeId, text: boxA.text, role: boxA.role, top: boxA.top, left: boxA.left, w: boxA.width, h: boxA.height },
          nodeB: { nodeId: boxB.nodeId, text: boxB.text, role: boxB.role, top: boxB.top, left: boxB.left, w: boxB.width, h: boxB.height },
          overlapArea: inter.area,
          overlapRect: { x: inter.x, y: inter.y, width: inter.width, height: inter.height },
          severity: inter.area > 150 ? 'CRITICAL' : 'MAJOR'
        });
      }
    }
  }

  return violations;
}

/**
 * Tiêu chí 3: Cụm tên Cô dâu, Chú rể và ký tự & TUYỆT ĐỐI không bao giờ giao nhau (intersection area = 0)
 */
function assertGroomBrideAmpersandSeparation(boxes) {
  const violations = [];
  const groomBoxes = boxes.filter(b => b.role === 'groom_name');
  const brideBoxes = boxes.filter(b => b.role === 'bride_name');
  const ampersandBoxes = boxes.filter(b => b.role === 'ampersand');

  const nameNodes = [...groomBoxes, ...brideBoxes];

  // 1. Kiểm tra Groom vs Bride
  for (const groom of groomBoxes) {
    for (const bride of brideBoxes) {
      if (isArtisticShadowOrLayer(groom, bride)) continue;
      const inter = computeIntersection(groom, bride);
      if (inter.intersects && inter.area > 0) {
        violations.push({
          assertion: 'GROOM_BRIDE_COLLISION',
          message: `Tên Chú rể "${groom.text}" đè lên Tên Cô dâu "${bride.text}"`,
          groomNode: { id: groom.nodeId, top: groom.top, left: groom.left, w: groom.width, h: groom.height },
          brideNode: { id: bride.nodeId, top: bride.top, left: bride.left, w: bride.width, h: bride.height },
          overlapArea: inter.area,
          severity: 'BLOCKER'
        });
      }
    }
  }

  // 2. Kiểm tra Groom/Bride vs Ampersand (&)
  for (const name of nameNodes) {
    for (const amp of ampersandBoxes) {
      // Chỉ xét nếu nằm cùng 1 cụm thiệp (khoảng cách top < 250px)
      if (Math.abs(name.top - amp.top) > 250) continue;

      const inter = computeIntersection(name, amp);
      if (inter.intersects && inter.area > 0) {
        violations.push({
          assertion: 'NAME_AMPERSAND_COLLISION',
          message: `Tên "${name.text}" giao nhau trực tiếp với ký hiệu "${amp.text}"`,
          nameNode: { id: name.nodeId, role: name.role, text: name.text, top: name.top, left: name.left, w: name.width, h: name.height },
          ampNode: { id: amp.nodeId, text: amp.text, top: amp.top, left: amp.left, w: amp.width, h: amp.height },
          overlapArea: inter.area,
          severity: 'BLOCKER'
        });
      }
    }
  }

  return violations;
}

/**
 * Tiêu chí 4: Kiểm tra cụm thông tin Nhà trai và Nhà gái không bị lệch hàng hoặc đè cột
 */
function assertFamilyColumnsAlignment(boxes) {
  const violations = [];
  const groomFamilyBoxes = boxes.filter(b => b.role === 'groom_family');
  const brideFamilyBoxes = boxes.filter(b => b.role === 'bride_family');

  for (const gf of groomFamilyBoxes) {
    for (const bf of brideFamilyBoxes) {
      // Xét các cặp Nhà trai - Nhà gái gần nhau
      const deltaY = Math.abs(gf.top - bf.top);

      // Nếu nằm cạnh nhau theo hàng ngang (Side-by-side, chênh lệch top ban đầu < 30px)
      if (deltaY < 30) {
        // Kiểm tra đè cột (Horizontal collision / intrusion)
        const leftBox = gf.left <= bf.left ? gf : bf;
        const rightBox = gf.left <= bf.left ? bf : gf;

        const leftRightEdge = leftBox.left + leftBox.width;
        if (leftRightEdge > rightBox.left + 2) {
          const overlapX = Math.round((leftRightEdge - rightBox.left) * 10) / 10;
          violations.push({
            assertion: 'FAMILY_COLUMN_OVERLAP',
            message: `Cột "${leftBox.text}" đè sang cột "${rightBox.text}" (${overlapX}px)`,
            leftBox: { id: leftBox.nodeId, text: leftBox.text, left: leftBox.left, w: leftBox.width },
            rightBox: { id: rightBox.nodeId, text: rightBox.text, left: rightBox.left, w: rightBox.width },
            overlapX,
            severity: 'CRITICAL'
          });
        }

        // Kiểm tra lệch hàng (Height asymmetry / baseline misalignment)
        const heightDiff = Math.abs(gf.height - bf.height);
        if (heightDiff > 24) {
          violations.push({
            assertion: 'FAMILY_ROW_MISALIGNMENT',
            message: `Khối thông tin Nhà trai và Nhà gái lệch chiều cao đáng kể (${heightDiff}px)`,
            gfHeight: gf.height,
            bfHeight: bf.height,
            heightDiff,
            severity: 'WARNING'
          });
        }
      } else if (deltaY < 200 && Math.abs(gf.left - bf.left) < 50) {
        // Nằm trên dưới dạng cột đơn: kiểm tra đè dọc
        const upper = gf.top < bf.top ? gf : bf;
        const lower = gf.top < bf.top ? bf : gf;
        const upperBottom = upper.top + upper.height;

        if (upperBottom > lower.top) {
          violations.push({
            assertion: 'FAMILY_VERTICAL_COLLISION',
            message: `Khối thông tin nhà phía trên đè dọc lên khối phía dưới`,
            upper: { id: upper.nodeId, text: upper.text, bottom: upperBottom },
            lower: { id: lower.nodeId, text: lower.text, top: lower.top },
            overlapY: upperBottom - lower.top,
            severity: 'CRITICAL'
          });
        }
      }
    }
  }

  return violations;
}

/**
 * Tiêu chí 5: Tên cô dâu chú rể không bị bẻ từ ngắt quãng vô lý
 */
function assertNoUnnaturalWordBreak(boxes) {
  const violations = [];
  const nameBoxes = boxes.filter(b => b.role === 'groom_name' || b.role === 'bride_name' || b.role === 'title_or_name');

  for (const box of nameBoxes) {
    if (!box.text) continue;

    // Mô phỏng ngắt dòng trong hộp văn bản
    const wrapResult = simulateTextWrap(box.text, box.width, box.fontSize, box.fontFamily);

    if (wrapResult.isWrapped) {
      // 1. Kiểm tra từ đơn lẻ cô lập ở dòng thứ 2 (Orphan word: "Huy", "Trí", "Hằng")
      if (wrapResult.orphanWord) {
        violations.push({
          assertion: 'NAME_ORPHAN_WORD_BREAK',
          message: `Tên "${box.text}" bị bẻ rớt từ đơn lẻ cụt lủn ở dòng cuối: "${wrapResult.lines[wrapResult.lines.length - 1]}"`,
          nodeId: box.nodeId,
          role: box.role,
          text: box.text,
          boxWidth: box.width,
          fontSize: box.fontSize,
          renderedLines: wrapResult.lines,
          severity: 'MAJOR'
        });
      }

      // 2. Với tên Cô dâu / Chú rể có font chữ to (>= 28px), việc rớt dòng thường gây đè lên ký tự & ngay bên dưới
      if (box.fontSize >= 28 && wrapResult.lines.length >= 2) {
        violations.push({
          assertion: 'LARGE_NAME_LINE_WRAP',
          message: `Tên cưới nổi bật (${box.fontSize}px) bị bẻ thành ${wrapResult.lines.length} dòng, có nguy cơ cao đè lên các biểu tượng xung quanh`,
          nodeId: box.nodeId,
          role: box.role,
          text: box.text,
          renderedLines: wrapResult.lines,
          severity: 'WARNING'
        });
      }
    }
  }

  return violations;
}

/**
 * Chạy toàn bộ bộ tiêu chí Assertions trên một danh sách các Box đã chuẩn hóa
 */
function runAllAssertions(boxes, containerWidth, viewportWidth, isScaled = true) {
  const horizontalOverflow = assertNoHorizontalOverflow(boxes, containerWidth, viewportWidth, isScaled);
  const textOverlap = assertNoIndependentTextOverlap(boxes);
  const ampersandSeparation = assertGroomBrideAmpersandSeparation(boxes);
  const familyAlignment = assertFamilyColumnsAlignment(boxes);
  const wordBreak = assertNoUnnaturalWordBreak(boxes);

  const allViolations = [
    ...horizontalOverflow,
    ...textOverlap,
    ...ampersandSeparation,
    ...familyAlignment,
    ...wordBreak
  ];

  return {
    totalViolations: allViolations.length,
    passed: allViolations.length === 0,
    breakdown: {
      horizontalOverflowCount: horizontalOverflow.length,
      textOverlapCount: textOverlap.length,
      ampersandSeparationCount: ampersandSeparation.length,
      familyAlignmentCount: familyAlignment.length,
      wordBreakCount: wordBreak.length
    },
    violations: allViolations
  };
}

module.exports = {
  assertNoHorizontalOverflow,
  assertNoIndependentTextOverlap,
  assertGroomBrideAmpersandSeparation,
  assertFamilyColumnsAlignment,
  assertNoUnnaturalWordBreak,
  runAllAssertions,
  computeIntersection,
  isArtisticShadowOrLayer
};
