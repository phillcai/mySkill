#!/usr/bin/env node

const args = process.argv.slice(2);

// 工具函数：格式化日期和星期
function formatDateWithWeekday(date) {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekday = weekdays[date.getDay()];
  return `${year}-${month}-${day} ${weekday}`;
}

// 获取指定偏移天数的日期
function getDateWithOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date;
}

// 获取本周的日期范围（周一到今天）
function getThisWeekRange() {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 (周日) 到 6 (周六)

  // 计算本周一
  const monday = new Date(today);
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  monday.setDate(today.getDate() - daysFromMonday);

  return { start: monday, end: today };
}

// 获取上周的日期范围
function getLastWeekRange() {
  const today = new Date();
  const dayOfWeek = today.getDay();

  // 计算上周一
  const lastMonday = new Date(today);
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  lastMonday.setDate(today.getDate() - daysFromMonday - 7);

  // 计算上周日
  const lastSunday = new Date(lastMonday);
  lastSunday.setDate(lastMonday.getDate() + 6);

  return { start: lastMonday, end: lastSunday };
}

// 命令：今天、昨天、前天
function showRecentDays() {
  console.log('今天：', formatDateWithWeekday(getDateWithOffset(0)));
  console.log('昨天：', formatDateWithWeekday(getDateWithOffset(-1)));
  console.log('前天：', formatDateWithWeekday(getDateWithOffset(-2)));
}

// 命令：本周日期范围
function showThisWeek() {
  const { start, end } = getThisWeekRange();
  console.log('本周：');
  console.log('  开始：', formatDateWithWeekday(start));
  console.log('  结束：', formatDateWithWeekday(end));
  console.log('\n详细日期：');
  const totalDays = Math.floor((end - start) / (24 * 60 * 60 * 1000));
  for (let i = 0; i <= totalDays; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    console.log('  ', formatDateWithWeekday(date));
  }
}

// 命令：上周日期范围
function showLastWeek() {
  const { start, end } = getLastWeekRange();
  console.log('上周：');
  console.log('  开始：', formatDateWithWeekday(start));
  console.log('  结束：', formatDateWithWeekday(end));
  console.log('\n详细日期：');
  for (let i = 0; i <= 6; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    console.log('  ', formatDateWithWeekday(date));
  }
}

// 解析日期字符串为本地时间（避免 UTC 偏移导致日期漂移）
function parseLocalDate(dateStr) {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  return new Date(dateStr);
}

// 命令：批量转换日期
function batchConvertDates(dates) {
  console.log('批量日期转换：');
  dates.forEach(dateStr => {
    try {
      const date = parseLocalDate(dateStr);
      if (isNaN(date.getTime())) {
        console.log(`  ${dateStr} - 无效日期`);
      } else {
        console.log(`  ${formatDateWithWeekday(date)}`);
      }
    } catch (e) {
      console.log(`  ${dateStr} - 解析失败`);
    }
  });
}

// 显示帮助信息
function showHelp() {
  console.log(`
日期时间工具

用法:
  node date-time.js [命令] [参数]

命令:
  recent, r           显示今天、昨天、前天的日期和周几
  this-week, tw       显示本周的日期范围（周一到周日）
  last-week, lw       显示上周的日期范围（周一到周日）
  batch, b <dates...> 批量转换日期，返回日期和周几
  help, h             显示帮助信息

示例:
  node date-time.js recent
  node date-time.js this-week
  node date-time.js last-week
  node date-time.js batch 2024-01-01 2024-12-25 2025-06-15
  `);
}

// 主程序
function main() {
  const command = args[0];

  switch (command) {
    case 'recent':
    case 'r':
      showRecentDays();
      break;

    case 'this-week':
    case 'tw':
      showThisWeek();
      break;

    case 'last-week':
    case 'lw':
      showLastWeek();
      break;

    case 'batch':
    case 'b':
      if (args.length < 2) {
        console.error('错误：请提供至少一个日期');
        console.log('示例: node date-time.js batch 2024-01-01 2024-12-25');
        process.exit(1);
      }
      batchConvertDates(args.slice(1));
      break;

    case 'help':
    case 'h':
    case undefined:
      showHelp();
      break;

    default:
      console.error(`未知命令: ${command}`);
      showHelp();
      process.exit(1);
  }
}

main();
