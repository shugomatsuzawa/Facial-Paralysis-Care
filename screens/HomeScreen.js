import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, ScrollView, View, Platform, Pressable, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenArrangement, { useScreenArrangement } from '../components/ScreenArrangement';
import ScreenScrollView from '../components/ScreenScrollView';
import { useTheme, ActivityIndicator, Card, List, Button, Text, Badge } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { CalendarList, LocaleConfig } from 'react-native-calendars';
import AdventureImage from '../components/AdventureImage';

LocaleConfig.locales['jp'] = {
  monthNames: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  monthNamesShort: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  dayNames: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
  dayNamesShort: ['日', '月', '火', '水', '木', '金', '土'],
  today: "今日"
};
LocaleConfig.defaultLocale = 'jp';

const monthIndex = (date) => {
  const [year, month] = date.split('-').map(Number);
  return year * 12 + month - 1;
};

const HomeScreen = ({ navigation }) => {
  const isSplit = useScreenArrangement();
  const colorScheme = useColorScheme();
  const theme = useTheme();
  const db = useSQLiteContext();
  const [items, setItems] = useState([]);
  const today = new Date().toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit",}).split("/").join("-");
  const calendarRef = useRef(null);
  const [calendar, setCalendar] = useState({
    width: 0,
    isSplit,
    initialMonth: today,
    visibleMonth: today,
    appearance: colorScheme,
    generation: 0,
  });

  const handleCalendarLayout = useCallback(({ nativeEvent: { layout: { width } } }) => {
    if (width <= 0) return;
    // 内部の初回幅キャッシュを更新し、閲覧中の月から表示を再開する。
    setCalendar(previous => previous.width === width && previous.isSplit === isSplit ? previous : {
      ...previous,
      width,
      isSplit,
      initialMonth: previous.visibleMonth,
      generation: previous.generation + 1,
    });
  }, [isSplit]);

  const handleMonthChange = useCallback(({ dateString }) => {
    if (!dateString) return;
    // サイズ変更前のインスタンスから遅れて届く通知は採用しない。
    setCalendar(previous => previous.generation !== calendar.generation || previous.visibleMonth === dateString
      ? previous
      : { ...previous, visibleMonth: dateString });
  }, [calendar.generation]);

  useEffect(() => {
    if (Platform.OS === 'ios') return;
    setCalendar(previous => previous.appearance === colorScheme ? previous : {
      ...previous,
      appearance: colorScheme,
      initialMonth: previous.visibleMonth,
      generation: previous.generation + 1,
    });
  }, [colorScheme]);

  // 再マウント後も、スクロールできる範囲は今月を中心とした前後50か月に保つ。
  const initialMonthOffset = monthIndex(calendar.initialMonth) - monthIndex(today);

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        try {
          // 実行したいSQL
          const rows = await db.getAllAsync(`
            SELECT
              *
            FROM
              (
                SELECT
                  rowid AS id,
                  strftime('%Y-%m-%d', created_at, 'unixepoch', 'localtime') AS date_string,
                  ansei + hitai + karui_heigan + tsuyoi_heigan + katame + biyoku + hoho + eee + kuchibue + henoji AS score,
                  row_number() over (
                    PARTITION BY date(created_at, 'unixepoch', 'localtime')
                    ORDER BY ansei + hitai + karui_heigan + tsuyoi_heigan + katame + biyoku + hoho + eee + kuchibue + henoji DESC
                  ) date_id
                FROM
                health_data
              ) with_date_id
            WHERE
              date_id = 1;
          `, []);
          setItems(rows);
        } catch (e) {
          console.warn('SELECT TABLE Failed.', e);
          setItems([]);
        }
      })();

    }, [db])
  );

  const calendarContent = (
    <View onLayout={handleCalendarLayout}>
      {calendar.width > 0 && calendar.isSplit === isSplit ?
        <CalendarList
          ref={calendarRef}
          key={calendar.generation}
          current={calendar.initialMonth}
          onMonthChange={handleMonthChange}
          pastScrollRange={50 + initialMonthOffset}
          futureScrollRange={50 - initialMonthOffset}
          monthFormat={'yyyy年 M月'}
          staticHeader
          calendarHeight={400}
          calendarWidth={calendar.width}
          horizontal={true}
          pagingEnabled={true}
          maxDate={today}
          style = {{ backgroundColor: theme.colors.dynamic.surface }}
          dayComponent={({date, state}) => {
            const item = items.find((v) => v.date_string === date.dateString);
            if (item) {
              return (
                <Pressable onPress={() => navigation.navigate('DataDetail',{ id: item.id, })} style={styles.calendarDayInner}>
                  <Text style={state === 'disabled' ? {color: theme.colors.dynamic.onSurfaceDisabled} : ''}>{date.day}</Text>
                  <Badge style={[styles.calendarDayBadge, item.score >= 40 ? {backgroundColor: theme.colors.badgeGold, color: theme.colors.dynamic.onBadgeGold} : item.score >= 20 ? {backgroundColor: theme.colors.badgeSilver, color: theme.colors.dynamic.onBadgeSilver} : {backgroundColor: theme.colors.dynamic.primary, color: theme.colors.dynamic.onPrimary}, state === 'today' ? [styles.calendarDayBadgeBorder, {borderColor: theme.colors.dynamic.onSurface}] : '']}>{JSON.stringify(item.score)}</Badge>
                  {/* <Text>{JSON.stringify(state)}</Text> */}
                </Pressable>
              );
            } else {
              return (
                <View style={styles.calendarDayInner}>
                  <Text style={state === 'disabled' ? {color: theme.colors.dynamic.onSurfaceDisabled} : ''}>{date.day}</Text>
                  <Badge style={[styles.calendarDayBadge, {backgroundColor: theme.colors.dynamic.surfaceDisabled}, state === 'today' ? [styles.calendarDayBadgeBorder, {borderColor: theme.colors.dynamic.onSurface}] : '']} />
                  {/* <Text>{JSON.stringify(state)}</Text> */}
                </View>
              );
            }
          }}
          theme={{
            calendarBackground: theme.colors.dynamic.surface,
            textSectionTitleColor: theme.colors.dynamic.onSurface,
            textSectionTitleDisabledColor: theme.colors.dynamic.onSurfaceDisabled,
            monthTextColor: theme.colors.dynamic.onSurface,
            arrowColor: theme.colors.dynamic.primary,
            'stylesheet.calendar.header': {
              week: {
                marginTop: 16,
                marginBottom: 10,
                flexDirection: 'row',
                justifyContent: 'space-around',
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.dynamic.outlineVariant,
              }
            },
            'stylesheet.calendar.main': {
              dayContainer: {
                flex: 1,
                alignItems: 'center',
              },
              emptyDayContainer: {
                flex: 1,
              },
            }
          }}
        />
      :
        <View style={styles.calendarLoadingContainer}>
          <ActivityIndicator animating={true} color={theme.colors.dynamic.primary} />
        </View>
      }
    </View>
  );
  const calendarButtons = (
    <View style={styles.calendarButtons}>
      <Button onPress={() => calendarRef.current?.scrollToMonth(today)}>今日</Button>
      <Button onPress={() => navigation.navigate('Data')}>全てのデータを表示</Button>
    </View>
  );
  const actions = (
    <View style={[styles.sectionContainer, isSplit && styles.noTopMargin]}>
      <List.Section style={[styles.roundedList, isSplit && styles.noTopMargin, {backgroundColor: theme.colors.dynamic.surface}]}>
        <List.Item title="今日のテスト" onPress={() => navigation.navigate('Diagnose01')} left={() => <List.Icon icon="stethoscope" color={theme.colors.dynamic.secondary} />} right={() => <List.Icon icon="chevron-right" color={theme.colors.dynamic.onSurfaceDisabled} />} style={[styles.iconList, styles.bb1, {borderBottomColor: theme.colors.dynamic.outlineVariant}]} />
        <List.Item title="練習モード（記録なし）" onPress={() => navigation.navigate('Training01')} left={() => <List.Icon icon="dumbbell" color={theme.colors.dynamic.tertiary} />} right={() => <List.Icon icon="chevron-right" color={theme.colors.dynamic.onSurfaceDisabled} />} style={styles.iconList} />
      </List.Section>
      <Card onPress={() => navigation.navigate('About')} style={[styles.mt10, {backgroundColor: theme.colors.primaryContainer}]}>
        <Card.Content style={styles.mt10}>
          <Text variant="titleLarge">はじめに</Text>
          <Text variant="bodyMedium">アプリの詳細情報と、顔面神経麻痺という病気について学びます。</Text>
        </Card.Content>
        <Card.Content style={styles.cardCover}>
          <AdventureImage style={{width: '100%', height: 180, objectFit: 'contain',}} />
        </Card.Content>
      </Card>
    </View>
  );

  if (isSplit) {
    return (
      <>
        <ScreenArrangement
          backgroundColor={theme.colors.dynamic.background}
          primary={
            <View style={[styles.calendarPane, {backgroundColor: theme.colors.dynamic.surface}]}>
              <ScrollView
                style={styles.container}
                contentContainerStyle={styles.calendarPaneContent}
                contentInsetAdjustmentBehavior="never"
              >
                {calendarContent}
                {calendarButtons}
              </ScrollView>
            </View>
          }
          secondary={
            <ScrollView contentInsetAdjustmentBehavior="never">
              {actions}
            </ScrollView>
          }
        />
        <StatusBar style="auto" />
      </>
    );
  }

  return (
    <ScreenScrollView
      style={[styles.container, {backgroundColor: theme.colors.dynamic.background}]}
      safeAreaEdges={Platform.OS === 'ios' ? [] : ['bottom']}
      contentInsetAdjustmentBehavior="scrollableAxes"
    >
      <SafeAreaView edges={['left', 'right']} style={{backgroundColor: theme.colors.dynamic.surface}}>
        {calendarContent}
        {calendarButtons}
      </SafeAreaView>
      <SafeAreaView edges={['left', 'right']}>
        {actions}
      </SafeAreaView>
      <StatusBar style="auto" />
    </ScreenScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  calendarPane: {
    flex: 1,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    overflow: 'hidden',
  },
  calendarPaneContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  sectionContainer: {
    marginVertical: 16,
    marginHorizontal: 16,
  },
  noTopMargin: {
    marginTop: 0,
  },
  calendarDayInner: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
  },
  calendarDayBadge: {
    alignSelf: 'auto',
  },
  calendarDayBadgeBorder: {
    borderWidth: 3,
    lineHeight: 14,
    paddingHorizontal: 0.
  },
  calendarButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  calendarLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    height: 400
  },
  roundedList: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  iconList: {
    paddingHorizontal: 16,
  },
  cardCover: {
    marginTop: 10,
    paddingBottom: 0,
  },
  mt10: {
    marginTop: 10,
  },
  bb1: {
    borderBottomWidth: 1,
  },
});

export default HomeScreen;
